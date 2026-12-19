"""Present hypotheses, guard evidence and unresolved obligations separately.

The UI can translate each predicate from its code, ordered display arguments
and input lines. When equivalent checks share a row, items keeps the original
predicate and line for every check. Grouping never changes the proof domain.
"""
import re
from dataclasses import dataclass

import sympy as sp
from sympy.polys.polyerrors import BasePolynomialError

from .model import Circle
from .nonzero import _expansion_size


_LINE = re.compile(r"^(?:追加条件　)?(\d+行目)　")

_REASONS = {
    "line": "直線が定まるには両端の点が異なる必要がある",
    "meet": "二直線に一意な有限交点があるには方向が平行でない必要がある",
    "circle": "三点を通る円が一意に定まるには三点が非共線である必要がある",
    "centered": "正の半径の円では中心と円周上の点が異なる",
    "diameter": "正の半径の円では直径の両端が異なる",
    "second_centers": "二円の第2交点が一意に定まるには中心が異なる必要がある",
    "second": "既知の共有点と異なる第2交点が存在するにはそこで接していない必要がある",
}


@dataclass(frozen=True)
class Construction:
    rule: str
    text: str
    line: int
    declared: int
    operation: str = ""

    @property
    def reason(self):
        return f"問題文の作図（{self.declared}行目）を仮定。{_REASONS[self.rule]}"

    def description(self):
        return f"作図の成立条件　{self.line}行目　{self.text}　{self.reason}"


def statement_sources(compiled, conditions):
    """Match particular occurrences, not algebraic factors or rendered text."""
    steps = {s.line: s for s in compiled.program.steps if s.provenance == "problem"}
    if not steps:
        return {}
    sources, declared = {}, {}
    for c in conditions:
        rule = c.construction
        if c.origin != "G" or rule not in _REASONS:
            continue
        line = compiled.origins.get(c.operation)
        step = steps.get(line)
        ref = compiled.shorthands.get(c.operation)
        if step is None:
            continue
        if ref is not None:
            # Only a literal reference in the command, not an auxiliary
            # constructed internally, e.g. an altitude of an orthocenter.
            if ref not in step.args:
                continue
        else:
            command = "second" if rule == "second_centers" else rule
            if step.op != command or compiled.objects[step.name].name != c.operation:
                continue
            ref = step.args
        sources[c.operation, rule] = line
        if rule in ("line", "circle"):
            declared[tuple(sorted(ref))] = line

    # A goal can repeat the very same line or circle in shorthand. Its use
    # cannot create a premise, nor can it discharge a separate auxiliary step.
    goal = compiled.program.goal
    if goal and declared:
        for name, ref in compiled.shorthands.items():
            if compiled.origins[name] == goal.line and (line := declared.get(tuple(sorted(ref)))):
                sources[name, "line" if len(ref) == 2 else "circle"] = line
    return sources


_PREDICATES = {
    "line": "distinct", "centered": "distinct", "diameter": "distinct",
    "circle": "noncollinear", "meet": "nonparallel",
    "second_centers": "distinct_centers", "second": "not_tangent",
}


def _name(compiled, arg):
    """Use input names, including primes, and language-neutral inline objects."""
    if isinstance(arg, tuple):
        names = " ".join(arg)
        return f"({names})" if len(arg) == 3 else names
    name = str(arg)
    if name in compiled.shorthands:
        return _name(compiled, compiled.shorthands[name])
    if name in compiled.aliases:
        alias = compiled.aliases[name]
        obj = compiled.problem._nodes.get(name)
        if alias not in compiled.objects and obj is not None:
            # The display alias for an internal altitude, etc. is localized.
            return obj.op + "(" + ", ".join(_name(compiled, a) for a in obj.args) + ")"
        return alias
    return name


def _construction(compiled, rule, operation):
    node = compiled.problem._nodes.get(operation)
    if node is None:
        # Historical callers may have supplied a four-field Construction.
        return _PREDICATES[rule], []
    args = node.args[:2] if rule == "second_centers" else node.args
    return _PREDICATES[rule], [_name(compiled, a) for a in args]


def _guard(compiled, ref):
    """Other guards whose meaning follows uniquely from the operation."""
    if ref.code:
        return ref.code, ref.args
    node = compiled.problem._nodes.get(ref.operation)
    if node is None:
        return "nonzero_guard", ()
    op, args = node.op, node.args
    if op in ("contact", "tangent_from", "polar"):
        return "point_off_center", args
    if op == "invert":
        return "point_off_center", args[::-1]
    if op == "pole":
        return "line_off_center", args
    if (op in ("intersection", "chord_midpoint", "unique_intersection", "common_tangent")
            and isinstance(args[0], Circle)):
        return "distinct_centers", args
    if op == "distance_ratio":
        return "distinct", args[2:]
    if op == "divide":
        return "distinct", args[:2]
    # Some operations have multiple unrelated guards. Do not guess which
    # one failed from its localized label, nor claim the point itself is ≠ 0.
    return "nonzero_guard", (node.name,)


def _metadata(compiled, ref):
    """Resolve an obligation by its typed origin, without reading prose."""
    goal = compiled.program.goal
    if isinstance(ref, tuple):
        code, args, line = ref
        if code in ("finite_intersection", "circle_exists") and goal:
            # The engine reports the actual pivot, not always the first pair.
            args = tuple(goal.args[i-1] for i in args)
            line = goal.line
        elif code in ("collapse_implication", "simple_polygon", "nonzero_area") and goal:
            line = goal.line
        elif code in ("positive_discriminant", "external_point", "positive"):
            obj = compiled.problem._nodes[args[0]]
            line = compiled.origins.get(obj.name)
            args = obj.args if code != "positive" else args
    else:
        line = ref.line or compiled.origins.get(ref.operation)
        if ref.origin == "D":
            return "denominator", [ref.raw], line
        if ref.origin == "S" and goal:
            line = goal.line
        if ref.construction in _PREDICATES:
            return (*_construction(compiled, ref.construction, ref.operation), line)
        code, args = _guard(compiled, ref)
    return code, [_name(compiled, a) for a in args], line


def _key(value, fallback):
    # A nonzero polynomial and its square-free part have the same zero
    # locus. Work only with small polynomials, never clear a denominator.
    if not isinstance(value, sp.Expr):
        return fallback
    if value.is_Pow and value.exp.is_Integer and value.exp > 0:
        value = value.base
    if (0 < len(value.free_symbols) <= 6 and value.count_ops() < 60
            and _expansion_size(value) <= 128):
        try:
            poly = sp.Poly(value, *sorted(value.free_symbols, key=sp.default_sort_key),
                           domain=sp.QQ_I)
            if not poly.is_zero and poly.total_degree() <= 20:
                return poly.sqf_part().monic().as_expr()
        except (BasePolynomialError, ValueError, TypeError, NotImplementedError, ArithmeticError):
            pass
    return fallback


def groups(compiled, result, details, pending, assumption, display, constructions=()):
    rows = {}

    def insert(kind, text, code, args, line, reason="", key=None):
        if not text:
            return
        identity = key if key is not None else (code, tuple(args), text)
        item = rows.setdefault((kind, identity),
                               dict(kind=kind, text=text, sources=[], reasons=[],
                                    code=code, args=args, lines=[], items=[]))
        if line and line not in item["lines"]:
            item["lines"].append(line)
            item["sources"].append(f"{line}行目")
        if reason and reason not in item["reasons"]:
            item["reasons"].append(reason)
        detail = dict(code=code, args=args, line=line, text=text)
        if detail not in item["items"]:
            item["items"].append(detail)
        return item

    if assumption:
        for eq in assumption.get("equations", [assumption]):
            row = insert("assumption", eq["input"], "equation",
                         [eq["input"]], eq["line"])
            row["used"] = row.get("used", False) or eq["used"]

    for step, lines in compiled.program.assumption_groups():
        if step.op in ("triangle", "cyclic", "unit_points", "order") and len(step.args) > 1:
            label = ", ".join(step.args)
            reason = ("非共線な三点を宣言" if step.op == "triangle" else
                      "円周上の相異なる点を宣言")
            for line in lines:
                insert("guaranteed", label + " は相異なる", "distinct", list(step.args),
                       line, reason)

    refs = {compiled.display(message): ref for message, ref in result.condition_refs.items()}

    def add(kind, raw):
        ref = refs.get(raw)
        if ref is None:
            code, args, line = kind, [], None
        else:
            code, args, line = _metadata(compiled, ref)

        # Preserve the legacy text and reasons. Neither the metadata nor the
        # mathematical decision depends on a translated prefix or formula.
        prefix = display(raw).removeprefix("追加条件　")
        match = _LINE.match(prefix)
        text = prefix[match.end():] if match else prefix
        label, sep, reason = text.partition(" ≠ 0")
        if sep:
            label += sep
        key = None
        if ref is not None and not isinstance(ref, tuple):
            if kind == "additional" and ref.group_key is not None:
                key = ("certified", ref.group_key)
            elif ref.origin in ("G", "D", "A"):
                key = (code, _key(ref.reduced, (tuple(args), ref.divisor)))
        row = insert(kind, label, code, args, line, reason.strip("　"), key)
        # Unstructured legacy diagnostics can still have a source prefix.
        if row and ref is None and match and match[1] not in row["sources"]:
            row["sources"].append(match[1])

    for guard in constructions:
        code, args = _construction(compiled, guard.rule, guard.operation)
        row = insert("construction", guard.text, code, args, guard.line, guard.reason,
                     (guard.rule, tuple(args), guard.text))
        row["rule"] = guard.rule
        row["provenance"] = "problem"
        row.setdefault("declarations", [])
        if guard.declared not in row["declarations"]:
            row["declarations"].append(guard.declared)
    for s in details:
        add("guaranteed", s)
    for s in pending:
        ref = refs.get(s)
        if isinstance(ref, tuple):
            unresolved = not ref[0].startswith("undefined_")
        elif ref is not None:
            unresolved = ref.reduced != 0
        else:
            unresolved = result.status in ("証明済み", "追加条件の下で証明済み")
        add("additional" if unresolved else "diagnostic", s)
    for row in rows.values():
        if len(row["items"]) == 1:
            del row["items"]
    return list(rows.values())
