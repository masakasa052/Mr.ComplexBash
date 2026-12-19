"""Exact symbolic identities and exact pointwise checks on the same graph."""
from collections.abc import Mapping
from dataclasses import dataclass, field
from functools import partial
from itertools import combinations
from typing import Optional

import sympy as sp

from .angles import Angle
from .unit import BISECTORS, CENTERS, Lift, OrderScope, Unverified, boundary_order
from .model import SIMILARITIES, Circle, Line, Node, Point, describe
from .nonzero import unit_reason
from .methods import Selection, select
from .algebra import Basis, exact_number, fingerprint, pretty, reduce_fraction, sparse_reduce
from .witness import candidates, compatible, exact_reduce


# Adding a predicate must not silently disable evidence it might need.
_NO_RANK_EVIDENCE = frozenset({
    "parallel", "perpendicular", "equal", "equal_length", "on_circle", "on_line", "collinear",
    "equilateral", "rectangle",
})


@dataclass(frozen=True)
class Coordinate:
    symbol: sp.Symbol
    local: sp.Expr
    expanded: sp.Expr
    conjugate: sp.Expr


@dataclass
class Condition:
    origin: str
    operation: str
    raw: str
    divisor: sp.Expr
    reason: str = ""
    reduced: Optional[sp.Expr] = field(default=None, compare=False)
    certificate: str = ""
    # A smaller equivalent nonzero test, valid under preceding guards only.
    # Neither the original divisor nor its use in the coordinate is changed.
    equivalent: Optional[tuple[sp.Expr, str]] = field(default=None, compare=False)
    # A necessary geometric predicate, independent of how it is proved or
    # which source (statement, auxiliary, unknown) supplied the construction.
    construction: str = ""
    line: Optional[int] = field(default=None, compare=False)
    code: str = field(default="", compare=False)
    args: tuple = field(default=(), compare=False)
    group_key: object = field(default=None, compare=False)


@dataclass
class Result:
    scope: str
    goal: str
    inputs: list
    constructions: list
    values: dict
    status: str = "判定不能"
    coordinates: dict = field(default_factory=dict)
    conditions: list = field(default_factory=list)
    residuals: list = field(default_factory=list)
    equations: list = field(default_factory=list)
    notes: list = field(default_factory=list)
    pending: list = field(default_factory=list)
    evaluations: dict = field(default_factory=dict)
    cache_hits: dict = field(default_factory=dict)
    methods: dict[str, Selection] = field(default_factory=dict)
    multipliers: dict[str, sp.Expr] = field(default_factory=dict)
    orders: list[OrderScope] = field(default_factory=list)
    roots: dict[str, sp.Expr] = field(default_factory=dict)
    arc_differences: set = field(default_factory=set)
    real_roots: dict = field(default_factory=dict)
    squared_measures: dict = field(default_factory=dict)
    checks: list = field(default_factory=list)
    proof: dict = field(default_factory=dict)
    calculation: Optional[sp.Expr] = None
    incidence_checks: dict[tuple[str, str, str], sp.Expr] = field(default_factory=dict)

    elapsed_seconds: float = field(default=0., compare=False)
    witness: Optional[dict] = None
    witness_attempts: int = 0
    witness_checks: int = 0
    assumption: dict = field(default_factory=dict)
    condition_refs: dict = field(default_factory=dict, compare=False, repr=False)

    def __str__(self):
        region = "指定配置のみ" if self.scope == "exact" else "H と G を満たす全配置"
        if self.scope == "symbolic" and self.goal == "構成の定義域が空でない":
            region = "記号計算、個々の配置では G が必要"
        if self.scope == "symbolic" and self.status == "構成不能":
            region = "H の下で構成が成立する配置なし"
        if self.scope == "symbolic" and any(v != 0 for v in self.incidence_checks.values()):
            region = "記号計算、構成の前提を未確認"
        if self.assumption and self.scope == "symbolic":
            region = "H、G と明示した等式を満たす全配置"
        if self.status == "追加条件の下で証明済み":
            region += "のうち追加条件が成立する範囲"
        status = self.status
        if self.scope == "exact" and status == "証明済み":
            status = "成立"
        lines = [f"{status} [{region}]  目標 {self.goal}",
                 "初期点 " + ", ".join(self.inputs)]
        if self.assumption:
            info = self.assumption
            used = "使用" if info["used"] else "未使用"
            implication = "確認済み" if info["implication"] else "未確認"
            lines.extend((f"仮定（{used}）　{info['input']}", f"含意 {implication}　"
                          f"定義域 {info['domain']}　配置の存在 {info['existence']}"))
        lines.extend(str(order) for order in self.orders if order.source != "追加仮定")
        if self.roots:
            lines.append("共有する平方根 " + ", ".join(f"{n} ↦ {s}" for n, s in self.roots.items()))
        lines.extend(f"{k} = sqrt({d}) > 0、共役は自身" for k, d in self.real_roots.items())
        lines.extend(f"{n} = sqrt({d})" for n, d in self.squared_measures.items())
        lines.extend(self.checks)
        if self.values:
            lines.append("指定値 " + str(self.values))
        if self.witness is not None:
            lines.append(f"構成条件の共通具体例（{self.witness_attempts} 回目） {self.witness}")
        elif self.witness_attempts:
            lines.append(f"共通具体例の採用なし（{self.witness_attempts} 回試行）。記号で検査")
        for label, t in self.multipliers.items():
            lines.append(f"回転乗数 exp(i*({label})) = {t}")
        lines.extend(self.constructions)
        for c in self.conditions:
            lines.append(f"{c.origin} {c.operation}  必要条件 {c.raw} ≠ 0  値 {c.divisor}  {c.reason}")
        for (name, p, obj), value in self.incidence_checks.items():
            lines.append(f"{name}  所属の検査 {p} ∈ {obj}  判定式の左辺 {value}（必要値 0）")
        for name, m in self.methods.items():
            label = f"center({name})" if m.operation == "center" else name
            lines.append(f"{label}  方法 {m.name}  根拠 {m.reason}")
        for n, z in self.coordinates.items():
            lines.append(f"{n} [{z.symbol}]  参照式 {z.local}  展開式 {z.expanded}  共役 {z.conjugate}")
        lines.extend(f"判定式の左辺  {label} = {value}"
                     for label, value in zip(self.equations, self.residuals))
        lines.extend(self.notes)
        if self.pending:
            lines.append("未確認 " + " / ".join(self.pending))
        lines.append(f"証明処理時間 {self.elapsed_seconds:.6f} 秒")
        return "\n".join(lines)


class Undefined(Exception):
    """A mandatory construction has failed before division."""


class Run:
    def __init__(self, problem, values, mode="SR", samples=None, *, probe=False):
        self.problem = problem
        self.mode = mode
        self.samples = samples
        self.probe = probe
        self.skip_lookup = False
        # Optional fixed-angle arithmetic belongs to this proof alone.  Even
        # exact probes must use the same conjugation and zero tests.
        make_basis, read_value = Basis, exact_number
        if hasattr(problem, "_arithmetic"):
            arithmetic = problem._arithmetic()
            make_basis, read_value = arithmetic.basis, arithmetic.exact_number
            self.reduce, self.fingerprint = arithmetic.reduce, arithmetic.fingerprint
        else:
            self.reduce = sparse_reduce if mode != "baseline" and values is None else reduce_fraction
            if probe:
                self.reduce = exact_reduce
            self.fingerprint = partial(fingerprint, reducer=self.reduce)
        self.pretty = partial(pretty, reducer=self.reduce)
        self.nodes = list(problem._nodes.values())
        self.assumptions = problem._assumptions
        points = [p for p in self.nodes if isinstance(p, Point)]
        # on_circle can use a center without mutating the input graph or
        # reserving a user-visible name. Parentheses cannot occur in an ID.
        self.centers = problem._centers.copy()
        for circle in self.nodes:
            if isinstance(circle, Circle) and circle not in self.centers:
                if circle.op == "circle_centered":
                    self.centers[circle] = circle.args[0]
                    continue
                center = Point(f"center({circle})", "center", (circle,))
                self.centers[circle] = center
                points.append(center)
        self.plans = {}
        self.computed = {}
        # Point formulas and proof expressions share the same let bindings
        # and real-root branch obligations for this run only.
        self.let_values = {}
        self.expression_norms = {}
        self.nonzero_rules = {}
        self.radical_divisors = sp.S.One
        self.basis = make_basis(points)
        self.cross, self.dot = self.basis.cross, self.basis.dot
        self.norm, self.bar = self.basis.norm, self.basis.bar
        initial = self.initial = [p for p in points if not p.args]
        self.fixed = problem._fixed
        self.parameters = {n: self.basis.unit_parameter(n) for n in problem._angles}
        self.exact = values is not None
        self.values = {}
        if self.exact:
            if set(values) != {p.name for p in initial} | set(self.parameters):
                raise ValueError("supply all initial points and angle multipliers by name")
            for n in self.parameters:
                t = values[n]
                if isinstance(t, Angle):
                    if t.owner is not problem or t.terms or t.triangles:
                        raise ValueError("expected a fixed angle from this problem")
                    t = self.fixed(t.degrees)
                else:
                    t = read_value(t)
                if self.reduce(self.norm(t)-1) != 0:
                    raise ValueError(f"{n} must be a unit multiplier")
                self.values[n] = t
            for p in initial:
                z = read_value(values[p.name])
                if p.op == "real" and z.as_real_imag()[1] != 0:
                    raise ValueError(f"{p.name} must be real")
                if p.op == "unit" and self.reduce(self.norm(z) - 1) != 0:
                    raise ValueError(f"{p.name} must be on the unit circle")
                self.values[p.name] = z
        self.out = Result("exact" if self.exact else "symbolic", "",
                          [f"{p.op}({p.name})" for p in initial],
                          [f"{n.name} = {describe(n.op, n.args)}" for n in self.nodes if n.args],
                          self.values)
        for n, t in self.parameters.items():
            self.out.multipliers[n] = self.values.get(n, t)
            self.record("H", n, str(t), self.values.get(n, t)).reason = "絶対値 1、共役は逆数"
        self.directions = {}
        self.known = {(): "非零定数"}
        self.triangle_edges = []
        self.denominators = {}
        self.lift = Lift(problem, self)

    def _distinct_pairs(self):
        pairs = {frozenset((a.name, b.name)) for _, row in self.assumptions
                 for a, b in combinations(row, 2)}
        for order in self.out.orders:
            pairs.update(map(frozenset, combinations(order.points, 2)))
        return pairs

    def unit_reason(self, expr):
        """Certify nonvanishing from declarations, retaining any branch restriction."""
        units = {p.name: self.basis.names[p] for p in self.initial if p.op == "unit"}
        units.update((n, self.parameters[n]) for n in self.problem._angles)
        return unit_reason(expr, units, self.out.roots, self._distinct_pairs(), self.out.arc_differences)

    def _separated_by_line(self, a, b):
        """Use only prior incidences. The guards of the incident point remain in force."""
        for point, other in ((a, b), (b, a)):
            if point.op == "rotate" and point.args[0].op == "unit" and other.op == "unit":
                # A nonzero projection of the actual difference suffices.
                # In particular, a reflection in a tangent foot stays on
                # the tangent. No special angle or incidence is assumed.
                anchor = point.args[0]
                delta = self.point(point) - self.point(other)
                if not self.exact and delta.count_ops() <= 100 and not self.out.real_roots:
                    projection = self.reduce(self.dot(delta, self.point(anchor)))
                    if reason := self.unit_reason(projection):
                        return f"{point}−{other} と {anchor} の内積が非零。{reason}"
            if point.op not in ("meet", "on_line"):
                continue
            for line in point.args:
                if (line.op == "parallel_through" and line.args[1].op == "line"
                        and other in line.args[1].args and not self.exact and not self.out.real_roots):
                    anchor, base = line.args
                    offset = self.point(other) - self.point(anchor)
                    direction = self.direction(base)
                    if offset.count_ops() + direction.count_ops() <= 60:
                        det = self.reduce(self.cross(offset, direction))
                        if reason := self.unit_reason(det):
                            return f"{point} は {line} 上だが {other} はその上にない。{reason}"
                if line.op != "line":
                    continue
                u, v = line.args
                triple = (u, v, other)
                if len(set(triple)) != 3:
                    continue
                if any(op == "noncollinear" and set(row) == set(triple)
                       for op, row in self.assumptions):
                    reason = "非共線の仮定"
                elif all(p.op == "unit" for p in triple):
                    pairs = self._distinct_pairs()
                    if not all(frozenset((x.name, y.name)) in pairs
                               for x, y in combinations(triple, 2)):
                        continue
                    reason = "同一円上の相異なる三点は共線でないこと"
                else:
                    continue
                return f"{reason}より、{other} は直線 {u}{v} 上になく、{point} はその上にある"
        return ""

    def record(self, origin, op, raw, divisor):
        # Keep the source expression even when SymPy has already combined terms.
        item = Condition(origin, op, raw, divisor)
        self.out.conditions.append(item)
        return item

    def require(self, origin, op, raw, expr, *, direction=False, construction=""):
        item = self.record(origin, op, raw, expr)
        item.construction = construction
        if self.skip_lookup and origin == "G" and self.out.witness is not None:
            # Nonempty domain, NOT universal nonvanishing. Keep the original
            # guard, including its uncancelled expression, on the result.
            self.out.witness_checks += 1
            item.reason = "構成の定義域（共通具体例で同時成立）"
            return expr
        value = self.reduce(expr)
        item.reduced = value
        if self.probe:
            if value.free_symbols or value.is_zero is not False:
                raise Undefined("具体配置で非零を確認できない")
            item.reason = "具体値で確認"
            return value
        if value == 0:
            item.reason = "零"
            if origin == "H":
                raise ValueError(f"violated or inconsistent assumption: {op}")
            raise Undefined(f"{op} に必要な {raw} が 0")
        if origin == "G" and self.nonzero_rules:
            # Inspect only previous facts. Registering this guard first would
            # allow a line or intersection to justify its own existence.
            item.certificate = self.product_evidence(value) or ""
        if self.skip_lookup and origin == "G" and direction:
            item.reason = "構成の定義域"
            return value
        key = self.fingerprint(value)
        if direction and key not in self.known:
            # A nonzero determinant implies both input vectors are nonzero.
            for edge in self.triangle_edges:
                k = self.fingerprint(self.cross(value, edge))
                if k in self.known:
                    self.known[key] = f"K(方向,{edge}) が非零（{self.known[k]}）"
                    break
        item.reason = self.known.get(key, "仮定" if origin == "H" else "構成の定義域")
        self.known.setdefault(key, op)
        self.known.setdefault(self.fingerprint(self.bar(value)), op + " の共役")
        if direction:
            self.known.setdefault(self.fingerprint(self.norm(value)), f"{op} の方向の長さの二乗")
        return value

    def find_witness(self):
        trials = self.samples
        if trials is None:
            trials = candidates(self.initial, self.lift.extension, self.problem._angles)
        for values in trials:
            self.out.witness_attempts += 1
            if not isinstance(values, Mapping):
                continue
            try:
                # A fresh exact run checks all H and G, including unused nodes,
                # without consulting the goal or accumulating partial evidence.
                sample = Run(self.problem, values, probe=True).check(None)
            except (ValueError, ArithmeticError):
                continue
            if (sample.status == "証明済み" and not sample.pending
                    and compatible(self.out.orders, sample.values)):
                self.out.witness = dict(sample.values)
                break

    def domains(self):
        self.lift.prepare()
        if self.mode == "SWR" and not self.exact:
            self.find_witness()
        self.lift.guard_triangles()
        for label in self.lift.angles:
            self.parameters[label] = self.out.multipliers[label] = self.lift.multiplier(label)
        for op, args in self.assumptions:
            pts = [self.point(p) for p in args]
            u = pts[1] - pts[0]
            label = describe(op, args)
            if op == "distinct":
                self.require("H", label, f"{args[1]}−{args[0]}", u)
            else:
                v = pts[2] - pts[0]
                self.require("H", label, f"K({args[1]}−{args[0]},{args[2]}−{args[0]})",
                             self.cross(u, v))
                for edge in (u, v, v-u):
                    self.triangle_edges.append(edge)
                    self.known.setdefault(self.fingerprint(edge), label)
        # Validation of unused constructions demands their guards, not their values.
        for n in self.nodes:
            if n in self.problem.options:
                self.construct_extended(n)
            elif n.op in ("divide", "external_divide"):
                a, b, ratio = n.args
                try:
                    self.require("G", n.name, f"{b}−{a}", self.point(b)-self.point(a))
                    item = self.out.conditions[-1]
                    item.code, item.args = "distinct", (a.name, b.name)
                except Undefined as exc:
                    raise Undefined(f"{n}　分点の両端 {a} と {b} が一致している") from exc
                if n.op == "external_divide":
                    m, k = ratio.value.numerator, ratio.value.denominator
                    try:
                        self.require("G", n.name, f"外分比の差 {m}−{k}", sp.Integer(m-k))
                    except Undefined as exc:
                        raise Undefined(f"{n}　外分比が 1:1 のとき有限の外分点は存在しない") from exc
            elif n.op == "invert":
                p, circle = n.args
                delta = self.point(p)-self.center(circle)
                try:
                    self.require("G", n.name, f"{p}−中心({circle})", delta)
                except Undefined as exc:
                    raise Undefined(f"{n}　{p} が反転中心と一致し、反転できない") from exc
            elif n.op in CENTERS + ("arc_midpoint",):
                # guard_triangles checked the domain. Exact evaluation also
                # checks representability, and prove() exposes the coordinates.
                if self.exact or not self.has_goal:
                    self.point(n)
            elif n.op in BISECTORS:
                if self.lift.required is None or n in self.lift.required:
                    self.direction(n)
            elif n.op == "line":
                a, b = n.args
                direction = self.direction(n)
                try:
                    self.require("G", n.name, f"{b}−{a}", direction, direction=True,
                                 construction="line")
                    guard = self.out.conditions[-1]
                    if not guard.certificate:
                        guard.certificate = self._separated_by_line(a, b)
                except Undefined as exc:
                    raise Undefined(f"{n}　{a} と {b} が一致し、直線が定まらない") from exc
            elif n.op == "meet":
                l1, l2 = n.args
                det = self.cross(self.direction(l1), self.direction(l2))
                try:
                    self.denominators[n] = self.require(
                        "G", n.name, f"K(dir({l1}),dir({l2}))", det, construction="meet")
                    if l1.op == l2.op == "line":
                        a, c = l1.args
                        b, d = l2.args
                        if boundary_order(self.out.orders, (a, b, c, d)):
                            self.out.conditions[-1].certificate = (
                                "円周上で二弦の端点が交互に並ぶので内部の一点で交わる")
                        elif any(p.op == "coordinate" for p in (a, b, c, d)):
                            self.out.conditions[-1].equivalent = self._chord_pivot(a, c, b, d)
                except Undefined as exc:
                    if self.probe:
                        raise
                    # Parallel directions alone do not tell us whether
                    # the lines coincide for every, some, or no input.
                    u, d = self.line_data(l1)
                    v, _ = self.line_data(l2)
                    gap = self.reduce(self.cross(d, v-u))
                    if gap == 0:
                        reason = "一致し、交点が一意でない"
                    elif self._nonzero_evidence(gap):
                        reason = "相異なる平行線で、有限の交点がない"
                    else:
                        reason = "方向が平行で、一意な交点がない（一致するかどうかは未確認）"
                    raise Undefined(f"{n}　{l1} と {l2} は{reason}") from exc
            elif n.op == "circle_through":
                a, b, c = n.args
                z = self.point(a)
                u, v = self.point(b)-z, self.point(c)-z
                try:
                    self.denominators[n] = self.require(
                        "G", n.name, f"K({b}−{a},{c}−{a})", self.cross(u, v),
                        construction="circle")
                except Undefined as exc:
                    raise Undefined(f"{n}　{a}, {b}, {c} が共線または重複し、円が定まらない") from exc
            elif n.op in ("circle_centered", "circle_diameter"):
                a, b = n.args
                difference = self.point(b)-self.point(a)
                try:
                    self.require("G", n.name, f"{b}−{a}", difference,
                                 construction="centered" if n.op == "circle_centered" else "diameter")
                except Undefined as exc:
                    raise Undefined(f"{n}　{a} と {b} が一致し、半径が零になる") from exc
                if self.centers[n] is a:
                    # The supplied center has no alias node to report the choice.
                    self.plan("center", n)
            elif n.op == "tangent":
                circle, p = n.args
                self.check_incidence(n, p, circle)
                self.plan(n.op, n)
            elif n.op == "radical_axis":
                self.distinct_centers(n, *n.args)
                self.plan(n.op, n)
            elif n.op == "second_intersection":
                self.second_domain(n)

    def center_node(self, circle):
        # Only radical_axis admits a point in place of a circle. This keeps
        # the positive-radius guards on actual circle constructions intact.
        return circle if isinstance(circle, Point) else self.centers[circle]

    def center(self, circle, local=False):
        return self.point(self.center_node(circle), local)

    def radius_squared(self, circle, local=False):
        if isinstance(circle, Point):
            return sp.S.Zero
        return self.norm(self.point(circle.rim_point, local)-self.center(circle, local))

    def power(self, p, circle):
        return self.norm(self.point(p)-self.center(circle))-self.radius_squared(circle)

    def check_incidence(self, node, p, obj):
        # A missing equality cannot be admitted as one more open condition G.
        if isinstance(obj, Line):
            u, d = self.line_data(obj)
            value = self.cross(d, self.point(p)-u)
        else:
            value = self.power(p, obj)
        value = self.pretty(value)
        self.out.incidence_checks[node.name, p.name, obj.name] = value
        if value != 0:
            if self.exact or self._nonzero_evidence(value):
                raise Undefined(f"{node} の前提違反。{p} は {obj} 上にない")
            if isinstance(obj, Circle) and self.reduce(self.point(p)-self.center(obj)) == 0:
                raise Undefined(f"{node} の前提違反。{p} は正半径の円 {obj} の中心で円周上にない")
            raise Unverified(f"{node} に必要な所属 {p} ∈ {obj} を恒等式として確認できない")

    def distinct_centers(self, node, w, v):
        a, b = self.center_node(w), self.center_node(v)
        d = self.center(v)-self.center(w)
        p, circle = (w, v) if isinstance(w, Point) else (v, w)
        try:
            value = self.require("G", node.name, f"{b}−{a}", d,
                                 construction="second_centers" if node.op == "second_intersection" else "")
            guard = self.out.conditions[-1]
            if isinstance(p, Point):
                guard.code, guard.args = "point_off_center", (circle.name, p.name)
            else:
                guard.code, guard.args = "distinct_centers", (w.name, v.name)
            return value
        except Undefined as exc:
            if self.probe:
                raise
            if isinstance(p, Point):
                raise Undefined(f"{node}　点 {p} が円 {circle} の中心と一致し、根軸が定まらない") from exc
            diff = self.reduce(self.radius_squared(w)-self.radius_squared(v))
            if diff == 0:
                relation = "同一円"
            elif self._nonzero_evidence(diff):
                relation = "同心で半径が異なる円"
            else:
                relation = "同心円（半径の一致は未確認）"
            target = "根軸" if node.op == "radical_axis" else "第2交点"
            raise Undefined(f"{node}　{w} と {v} は{relation}のため{target}が定まらない") from exc

    def _chord_pivot(self, a, b, c, d):
        """Under both line guards, two unit chords are parallel iff ab = cd."""
        u, v, w, t = map(self.point, (a, b, c, d))
        if (sum(z.count_ops() for z in (u, v, w, t)) > 80
                or any(self.reduce(self.norm(z) - 1) != 0 for z in (u, v, w, t))):
            return None
        # conjugate(v-u) = -(v-u)/(uv). Cancel the two directions
        # only in the nonzero test, leaving both line guards in the result.
        return self.reduce(u*v - w*t), f"{a}*{b}−{c}*{d}"

    def _chord_secant(self, line, circle):
        """A strict interior point of a nontrivial chord is inside the disk."""
        if line.op != "line":
            return ""
        for point in line.args:
            if point.op not in ("midpoint", "divide"):
                continue
            a, b = point.args[:2]
            if a is b:
                continue
            # A through-circle or diameter already requires distinct rim
            # points. Other unit points can coincide unless H separates them.
            if a not in circle.rim_points or b not in circle.rim_points:
                if (circle.op != "circle_through"
                        or not all(p.op == "unit" for p in (*circle.args, a, b))
                        or not self.unit_reason(self.point(b) - self.point(a))):
                    continue
            kind = "中点" if point.op == "midpoint" else "内分点"
            return (f"{point} は円周上の相異なる {a}, {b} の{kind}なので円の内部にある。"
                    "この点を通る直線は円と相異なる二点で交わる")
        return ""

    def second_domain(self, node):
        first, circle, p = node.args
        if isinstance(first, Circle):
            d = self.distinct_centers(node, first, circle)
        self.check_incidence(node, p, first)
        self.check_incidence(node, p, circle)
        # Only the explicitly requested second point needs non-tangency.
        if isinstance(first, Line):
            raw = f"非接触 S({self.centers[circle]}−{p},dir({first}))"
            value = self.dot(self.center(circle)-self.point(p), self.direction(first))
        else:
            a, b = self.centers[first], self.centers[circle]
            raw = f"非接触 K({b}−{a},{p}−{a})"
            value = self.cross(d, self.point(p)-self.center(first))
        try:
            self.require("G", node.name, raw, value, construction="second")
        except Undefined as exc:
            raise Undefined(f"{node}　{first} と {circle} は {p} で接し、接点以外の第2交点がない") from exc
        if isinstance(first, Line):
            guard = self.out.conditions[-1]
            if not guard.certificate:
                guard.certificate = self._chord_secant(first, circle)

    def direction(self, line, local=False):
        key = (line, local)
        if key not in self.directions:
            a, b = line.args[:2]
            if line.op in BISECTORS:
                d = self.lift.arc(*line.args) - self.point(a, local)
                if line.op == "external_bisector":
                    d *= sp.I
                if not local:
                    self.require("G", line.name, "二等分線の方向", d, direction=True)
                    item = self.out.conditions[-1]
                    item.code, item.args = "nonzero_direction", (line.name,)
                    self.out.notes.append(f"{line} の方向 {d}")
            elif line.op == "line":
                d = self.point(b, local) - self.point(a, local)
            elif line.op in ("perp", "parallel_through"):
                d = self.direction(b, local) * (sp.I if line.op == "perp" else 1)
            elif line.op == "tangent":
                d = sp.I*(self.point(b, local)-self.center(a, local))
            elif line.op == "radical_axis":
                d = sp.I*(self.center(b, local)-self.center(a, local))
            else:
                raise ValueError(f"unknown line construction: {line.op}")
            self.directions[key] = d
        return self.directions[key]

    def line_data(self, line, local=False):
        if line.op in ("tangent", "radical_axis"):
            expanded, short = self.resolve(line.op, line)
            u = short if local else expanded
        else:
            u = self.point(line.args[0], local)
        return u, self.direction(line, local)

    def plan(self, operation, target):
        key = (operation, target)
        if key not in self.plans:
            method, evidence = select(operation, target)
            self.plans[key] = method, evidence
            self.out.methods[target.name] = Selection(operation, method.name, evidence.reason)
        return self.plans[key]

    def resolve(self, operation, target):
        key = (operation, target)
        if key not in self.computed:
            method, evidence = self.plan(operation, target)
            expanded, local = method.compute(self, target, evidence)
            self.computed[key] = self.pretty(expanded), self.pretty(local)
        return self.computed[key]

    def formula(self, node, local):
        if node.op == "on_line":
            line, parameter = node.args
            u, d = self.line_data(line, local)
            return u + self.point(parameter, local)*d
        if node.op in ("divide", "external_divide", "dilate"):
            a, b, scale = node.args
            start, end = self.point(a, local), self.point(b, local)
            m, n = scale.value.numerator, scale.value.denominator
            if node.op == "dilate":
                return end + sp.Rational(m, n)*(start-end)
            # The exterior section is beyond B for m>n, before A otherwise.
            return start + sp.Rational(m, m-n if node.op == "external_divide" else m+n)*(end-start)
        if node.op == "translate":
            p, a, b = node.args
            return self.point(p, local) + self.point(b, local) - self.point(a, local)
        if node.op == "invert":
            p, circle = node.args
            o = self.center(circle, local)
            # G protects both the positive radius and the conjugate divisor.
            return o + self.radius_squared(circle, local)/self.bar(self.point(p, local)-o)
        if node.op == "rotate":
            p, center, angle = node.args
            params = self.parameters if local or not self.exact else self.parameters | self.values
            t = self.fixed(angle.degrees) * sp.prod(params[n]**k for n, k in angle.terms)
            if not local:
                self.out.multipliers[angle.name] = t
            a = self.point(center, local)
            return a + t*(self.point(p, local)-a)
        a, b = node.args
        if node.op == "midpoint":
            return (self.point(a, local) + self.point(b, local))/2
        if node.op not in ("foot", "reflect"):
            raise ValueError(f"unknown point construction: {node.op}")
        p = self.point(a, local)
        u, d = self.line_data(b, local)
        den = self.norm(d)
        if not local:
            item = self.record("G", node.name, f"N(dir({b}))", den)
            item.reason = "定義済みの直線の方向は非零"
        foot = u + d*self.dot(p-u, d)/den
        return foot if node.op == "foot" else 2*foot-p

    def point(self, node, local=False):
        symbol = self.basis.names[node]
        if local:
            return symbol
        name = node.name
        if name in self.out.coordinates:
            self.out.cache_hits[name] = self.out.cache_hits.get(name, 0) + 1
            return self.out.coordinates[name].expanded
        if not node.args:
            z = self.values[name] if self.exact else symbol
            if not self.exact and node in self.lift.roots:
                z = self.lift.roots[node]**2
            short = z
            if node.op == "unit":
                self.record("H", name, str(symbol), z).reason = "単位円上、共役は逆数"
                self.basis.partners[symbol] = 1/symbol
                self.known.setdefault(self.fingerprint(z), "単位円")
        elif node.op in CENTERS + ("arc_midpoint",) and node not in self.problem.options:
            z = short = self.lift.coordinate(node)
        elif node.op == "coordinate":
            from .expressions import coordinate_value
            z = short = coordinate_value(self, node)
        elif node.op in ("center", "meet", "second_intersection"):
            target = node.args[0] if node.op == "center" else node
            z, short = self.resolve(node.op, target)
        else:
            z = self.pretty(self.formula(node, False))
            short = self.pretty(self.formula(node, True))
        self.out.evaluations[name] = self.out.evaluations.get(name, 0) + 1
        conjugate = self.pretty(self.bar(z))
        self.out.coordinates[name] = Coordinate(symbol, short, z, conjugate)
        return z

    def residual(self, label, expr):
        value = self.pretty(expr)
        self.out.equations.append(label)
        self.out.residuals.append(value)
        return value == 0

    def _dependencies(self, goal):
        """Roots are needed for a goal and for every mandatory domain check."""
        guarded = {"line", "meet", "tangent", "second_intersection", "radical_axis",
                   "divide", "external_divide", "invert"}
        needed = set(goal.args).union(self.problem._required_points)
        for node in reversed(self.nodes):
            if (node in needed or node.op in guarded or isinstance(node, Circle)
                    or node in self.problem.options):
                needed.update(x for x in node.args if isinstance(x, Node))
        return needed

    def check(self, goal, *, requested=None):
        self.has_goal = goal is not None or requested is not None
        if self.has_goal and self.problem.lazy_roots and not self.exact:
            target = goal if requested is None else Node("", "", requested)
            self.lift = Lift(self.problem, self, self._dependencies(target))
            if target.op == "expression":
                # Symbolic expressions need no unrelated initial coordinates.
                # Exact checks above still require the full declared hypotheses.
                self.assumptions = [(op, args) for op, args in self.assumptions
                                    if all(p in self.lift.required for p in args)]
        self.skip_lookup = (not self.exact and self.mode != "baseline"
                            and (goal is None or goal.op in _NO_RANK_EVIDENCE))
        out = self.out
        out.goal = goal.name if goal else (
            "指定配置で全構成が定義できる" if self.exact else "構成の定義域が空でない")
        try:
            self.domains()
            # Point formulas can have their own divisors. A statement marker
            # cannot exempt them from evaluation, even for an unrelated goal.
            for node in self.problem._required_points:
                self.point(node)
            if goal is not None and goal.op in ("expression", "collinear", "parallel", "perpendicular"):
                out.proof["conditions"] = list(dict.fromkeys(
                    [*out.proof.get("conditions", ()), *out.pending]))
            if requested is not None:
                for node in requested:
                    if isinstance(node, Point):
                        self.point(node)
                valid = True
            else:
                if goal is None:
                    valid = True
                else:
                    from .goal_proof import record
                    start = len(out.residuals)
                    valid = False
                    try:
                        valid = self.predicate(goal)
                    finally:
                        # A zero determinant may still lack a finite point or circle.
                        record(self, goal, start, valid)
        except Unverified as error:
            out.pending.append(str(error))
            return out
        except Undefined as error:
            out.status = "判定不能" if out.pending else "構成不能"
            out.notes.append(str(error))
            if out.pending:
                out.pending.append(str(error))
            return out
        if valid:
            out.status = "追加条件の下で証明済み" if out.pending else "証明済み"
        elif self.exact or "counterexample" in out.assumption:
            out.status = "反例あり"
        else:
            out.pending.append("恒等式または存在条件を確認できない。反例の自動探索は未実施")
        return out

    def predicate(self, goal):
        op, args = goal.op, goal.args
        if op == "expression":
            from .expressions import prove_expression
            return prove_expression(self, goal)
        if op in ("equal_area", "equal_product"):
            from .area_product import equal_area, equal_product
            return equal_area(self, args) if op == "equal_area" else equal_product(self, args)
        if op.removeprefix("strict_") in SIMILARITIES:
            from .similarity import Similarity
            return Similarity(self, args).prove(op)
        if op in ("parallel", "perpendicular"):
            from .goal_proof import direction_term
            d, e = map(self.direction, args)
            return self.vector_test(op, d, e, direction_term(self, args[0], d, "1"),
                                    direction_term(self, args[1], e, "2"))
        if op == "concurrent":
            self.goal_lines = [self.line_data(line) for line in args]
            return self.concurrent(self.goal_lines)
        if op == "on_line":
            point, line = args
            u, d = self.line_data(line)
            self.goal_lines = [(u, d)]
            return self.residual(f"K(dir({line}),{point}−基点)", self.cross(d, self.point(point)-u))
        if op == "on_circle":
            point, circle = args
            center, rim = self.centers[circle], circle.rim_point
            return self.residual(f"N({point}−{center})−N({rim}−{center})", self.power(point, circle))
        pts = list(map(self.point, args))
        a, b = pts[:2]
        if op == "equal":
            return self.residual("p₁−p₂", a-b)
        if op == "equal_length":
            return self.residual("N(p₁−p₂)−N(p₃−p₄)", self.norm(a-b)-self.norm(pts[2]-pts[3]))
        if op in ("rectangle", "strict_rectangle", "equilateral", "strict_equilateral"):
            c = pts[2]
            u, v = b-a, c-b
            if op.endswith("rectangle"):
                # These identities also make sense for a side of zero length.
                first = self.residual("p₁+p₃−p₂−p₄", a+c-b-pts[3])
                second = self.residual("S(p₂−p₁,p₃−p₂)", self.dot(u, v))
                edges = (u, v)
            else:
                first = self.residual("N(p₂−p₁)−N(p₃−p₂)", self.norm(u)-self.norm(v))
                second = self.residual("N(p₂−p₁)−N(p₁−p₃)", self.norm(u)-self.norm(a-c))
                edges = (u,)
            if not (first and second):
                return False
            if op.startswith("strict_"):
                return self.strict_sides(args, edges)
            return True
        if op == "cyclic":
            return self.cyclic(pts, args)
        if op == "collinear":
            p, q, r = args
            return self.vector_test(op, b-a, pts[2]-a, f"({q} - {p})", f"({r} - {p})")
        raise ValueError("unsupported predicate")

    def vector_test(self, op, u, v, x, y):
        # Display the division-free identity. Its left minus right is
        # -2i times the existing cross product, or twice the dot product.
        sign = "-" if op == "perpendicular" else ""
        equation = f"{x}*conj({y}) = {sign}conj({x})*{y}"
        self.out.proof["equation"] = equation
        if op == "collinear":
            ok = self.collinear(u, v)
        elif op == "parallel":
            ok = self.residual("K(d₁,d₂)", self.cross(u, v))
        else:
            ok = self.residual("S(d₁,d₂)", self.dot(u, v))
        scale = 2 if op == "perpendicular" else -2*sp.I
        reduced = scale*self.out.residuals[-1]
        # Products can be much larger than either coordinate literal.
        from .expressions import _bounded
        _bounded(reduced)
        self.out.proof.update(verified=ok, reduced=str(reduced))
        return ok

    def check_radical_product(self, value, *, kind="非零条件", failure=None):
        """Reject incompatible nonzero obligations on the selected real roots."""
        if not self.out.real_roots.keys() & value.free_symbols:
            return
        # In a quadratic quotient ring nonzero remainders can have zero
        # product, e.g. sqrt(t²)+t and sqrt(t²)-t. Retain BOTH p and q:
        # multiplying by p/q could cancel an earlier q.
        if (self.radical_divisors != 1
                and self.radical_divisors.count_ops() + value.count_ops() > 300):
            raise Unverified(f"実根を含む複数の{kind}の両立性を確認できない")
        p, q = sp.fraction(sp.together(value))
        product = self.reduce(self.radical_divisors * p * q)
        if product == 0 or self._branch(product) == "zero":
            raise Unverified(failure or "strict の条件を満たさない。必要な因子の積が零で同時に非零にできない")
        self.radical_divisors = product

    def strict_sides(self, args, edges):
        """Nondegeneracy belongs to the conclusion, not the construction."""
        for a, b, edge in zip(args, args[1:], edges):
            value = self.reduce(edge)
            item = self.record("S", "strict", f"{b}−{a}", value)
            item.code, item.args, item.reduced = "distinct", (a.name, b.name), value
            reason = self._nonzero_evidence(value) or self.product_evidence(value)
            branch = None
            if not reason and self.out.real_roots.keys() & value.free_symbols:
                branch = self._branch(value)
                if branch == "nonzero":
                    reason = "指定した実根で係数の内積が正"
            if value == 0 or branch == "zero":
                item.reason = "零"
                self.out.pending.append(f"strict の条件を満たさない。{a} と {b} が一致する")
                self.out.condition_refs[self.out.pending[-1]] = item
                return False
            if reason:
                item.reason = reason
            else:
                item.reason = "非零性未確認"
                self.check_radical_product(value)
                self.out.pending.append(f"strict の追加条件　{a} ≠ {b}（非零性を確認できない）")
                self.out.condition_refs[self.out.pending[-1]] = item
        return True

    def collinear(self, u, v):
        label = "K(p₂−p₁,p₃−p₁)"
        if self.exact or self.reduce(u) == 0:
            return self.residual(label, self.cross(u, v))
        # On u != 0, K(u,v) = N(u) Im(v/u). Keep the original
        # continuous residual as the goal even if the pivot disappears.
        guard = self.record("E", "collinear", "p₂−p₁", u)
        # The graph only admits independent inputs and finitely many open
        # guards. Nonzero rational functions in this basis remain nonzero
        # under the invertible change of variables documented in ENGINE.md.
        pivot = self.fingerprint(u)
        if pivot is None:
            guard.reason = "除算せず直接検査"
            return self.residual(label, self.cross(u, v))
        ratio = self.reduce(v/u)
        imaginary = self.reduce((ratio-self.bar(ratio))/(2*sp.I))
        if imaginary == 0:
            guard.reason = ("u=p₂−p₁, v=p₃−p₁。稠密な範囲で Im(v/u)=0。"
                            "連続な K(u,v)=0 に復帰、追加条件なし")
            self.out.notes.append(f"除数の分子（定数倍を除く） {pivot if pivot != () else 1}")
            return self.residual(label, self.cross(u, v))
        guard.reason = "比の計算のみ。元の行列式を直接検査"
        return self.residual(label, self.cross(u, v))

    def product_evidence(self, value):
        """Justify a product from its factors, even after expansion or aliasing."""
        if not self.nonzero_rules:
            return None
        if value not in self.nonzero_rules and -value in self.nonzero_rules:
            value = -value
        if value not in self.nonzero_rules:
            return None
        rule, factors = self.nonzero_rules[value]
        active, checked, reasons = {value}, set(), {}

        def visit(factor):
            if factor in checked:
                return True
            # Conjugating twice or simplifying can lead back to the same
            # expression. Require independent evidence on every path.
            if factor in active or len(active) > 64 or len(checked) > 256:
                return False
            if reason := self._nonzero_evidence(factor):
                reasons[factor] = reason
            elif factor in self.nonzero_rules:
                active.add(factor)
                if not all(map(visit, self.nonzero_rules[factor][1])):
                    return False
                active.remove(factor)
            else:
                return False
            checked.add(factor)
            return True

        if all(map(visit, factors)):
            return rule + "。" + "、".join(f"{z} は非零（{why}）" for z, why in reasons.items())

    def _nonzero_evidence(self, value):
        """Check a particular reduced expression, without adding a guard."""
        key = self.fingerprint(value)
        if key is None:
            return None
        if key not in self.known and (reason := self.unit_reason(value)):
            self.known[key] = reason
        # This also applies to a factor reached through a let or point.
        if key not in self.known:
            for norm in self.expression_norms:
                offset = self.reduce(value - norm)
                if not offset.free_symbols and offset.is_positive:
                    self.known[key] = "絶対値の二乗と正の定数の和"
                    break
        return self.known.get(key)

    def rank_guard(self, candidates, lines):
        """A pivot sufficient for existence cannot be restored by continuity."""
        first = None
        for positions, label, expression in candidates:
            val = self.pretty(expression)
            if val == 0:
                continue
            if reason := self._nonzero_evidence(val):
                self.out.notes.append(f"{label} ≠ 0 の根拠 {reason}")
                return True
            if first is None:
                first = (label, val, positions)
        if first is None:
            return False
        # All construction guards are retained in the result. A determinant
        # whose factors follow from them gives an actual finite intersection.
        if self.problem.search_existence and not self.exact:
            from .guard_evidence import GuardEvidence
            evidence = GuardEvidence(self.unit_reason)
            for guard in self.out.conditions:
                if guard.origin == "G" and guard.construction:
                    evidence.waiting.append((guard.reduced, guard.operation))
            label, val, _ = first
            reason, _ = evidence.inspect(val)
            if reason:
                self.out.checks.append(f"{label} ≠ 0　{reason}")
                return True
        # A common finite point is sufficient even if every pair of
        # directions may become parallel. Use only already computed lines.
        for i, (u, d) in enumerate(lines, 1):
            for label, p in (("基点", u), ("基点に方向ベクトルを足した点", u+d)):
                if all(self.reduce(self.cross(e, p-v)) == 0 for v, e in lines):
                    self.out.notes.append(f"直線 {i} の{label}が三直線の有限の共点")
                    return True
        if self.problem.search_existence:
            from .existence import common_point_exists
            if common_point_exists(self, lines):
                return True
        label, val, positions = first
        message = f"存在の追加条件 {label} = {val} ≠ 0"
        self.out.pending.append(message)
        self.out.condition_refs[message] = ("finite_intersection", positions, None)
        return True

    @staticmethod
    def _diameter_pair(matrix):
        """Find a diameter among four points, reusing cleared polynomial rows.

        Each row is s*[N(z), z, bar(z), 1] with s != 0.
        Twice the dot product of z−a and z−b is
        2N(z) − (a+b)bar(z) − (bar(a)+bar(b))z + a*bar(b) + b*bar(a).
        Test it after multiplying by s_a*s_b*s_z, without dividing by b−a.
        """
        rows = matrix.to_list()
        for i, j in combinations(range(4), 2):
            _, a, ab, sa = rows[i]
            _, b, bb, sb = rows[j]
            c0, c1 = 2*sa*sb, a*sb + b*sa
            c2, c3 = ab*sb + bb*sa, a*bb + b*ab
            if all(matrix.domain.is_zero(c0*n - c1*zb - c2*z + c3*s)
                   for k, (n, z, zb, s) in enumerate(rows) if k not in (i, j)):
                return i+1, j+1
        return None

    def cyclic(self, pts, args=None):
        unique, repeats = [], []
        for i, z in enumerate(pts):
            for j in unique:
                if self.reduce(z-pts[j]) == 0:
                    repeats.append((i, j))
                    break
            else:
                unique.append(i)
        if len(unique) <= 2:
            if args:
                self.out.proof.update(
                    equation="\n".join(f"{args[i]} - {args[j]} = 0" for i, j in repeats),
                    reduced="\n".join("0" for _ in repeats), verified=True)
            self.out.notes.append("相異なる点は高々二つ。正半径の円が存在")
            return True
        # A common distance from the origin gives an explicit circle.
        # When that distance vanishes all points coincide, also cyclic.
        if all(self.reduce(self.norm(z)-self.norm(pts[0])) == 0 for z in pts[1:]):
            for j in range(1, 4):
                self.residual(f"N(p{j+1})−N(p₁)", self.norm(pts[j])-self.norm(pts[0]))
            self.out.notes.append("原点から等距離。距離が零なら全点一致")
            return True
        # H and G guarantee that both denominators of each point are
        # nonzero. Cancelling factors only removes existing restrictions.
        rows, scales = [], []
        for z in pts:
            p, q = sp.fraction(self.reduce(z))
            r, s = sp.fraction(self.reduce(self.bar(z)))
            rows.append([p*r, p*s, q*r, q*s])
            scales.append(q*s)
        matrix = sp.Matrix(rows).to_DM()
        det = matrix.domain.to_sympy(matrix.det()) / sp.prod(scales)
        self.out.notes.append(f"各行の非零倍率 qs={scales}（H,G による）。積で割り戻した")
        if not self.residual("det[N(p),p,共役(p),1]", det):
            return False

        first = None
        for i, j, k in combinations(range(4), 3):
            # det[z, conjugate(z), 1] = -2i K before row scaling.
            minor = matrix.extract([i, j, k], [1, 2, 3])
            scale = scales[i] * scales[j] * scales[k]
            fraction = self.reduce(matrix.domain.to_sympy(minor.det()) / scale)
            if fraction == 0:
                continue
            label = f"点 {i+1},{j+1},{k+1} の K"
            # The nonzero factor i/2 drops out of the monic polynomial key.
            numerator = sp.fraction(fraction)[0]
            if reason := self._nonzero_evidence(numerator):
                self.out.notes.append(f"{label} ≠ 0 の根拠 {reason}")
                return True
            if first is None:
                first = (label, sp.factor_terms(sp.I * fraction / 2), (i+1, j+1, k+1))
        if first is None:
            reason = "三点以上が相異なり全点が共線となる配置では円が存在しない"
            if not self.exact:
                raise Unverified(reason)
            self.out.notes.append(reason)
            return False
        if self.problem.search_existence:
            pair = self._diameter_pair(matrix)
            if pair:
                i, j = pair
                self.out.notes.append(
                    f"点 {i},{j} を直径の両端とする円への所属を内積で確認。"
                    "両端一致なら内積の零から全点が一致し、正半径の円が存在")
                return True
            from .existence import circle_exists
            if circle_exists(self, pts):
                return True
        label, val, positions = first
        message = f"存在の追加条件 {label} = {val} ≠ 0"
        self.out.pending.append(message)
        self.out.condition_refs[message] = ("circle_exists", positions, None)
        return True

    def concurrent(self, lines):
        # K(d,z-u)=0 written in z and its conjugate. No slope or division.
        rows = [[self.bar(d), -d, d*self.bar(u)-self.bar(d)*u] for u, d in lines]
        from .concurrency import det3, row_determinant
        label = "det[共役(d),−d,d 共役(u)−共役(d)u]"
        if self.mode == "baseline":
            if not self.residual(label, sp.Matrix(rows).det(method="berkowitz")):
                return False
        elif self.exact or self.out.real_roots or hasattr(self.problem, "_arithmetic"):
            # Dependent generators require the appropriate relation reduction.
            if not self.residual(label, det3(rows)):
                return False
        else:
            value = row_determinant(rows, self.reduce)
            self.out.equations.append(label)
            self.out.residuals.append(value)
            if value != 0:
                return False
        pivots = (((i+1, j+1), f"直線 {i+1},{j+1} の方向の K", self.cross(lines[i][1], lines[j][1]))
                  for i, j in combinations(range(3), 2))
        if self.rank_guard(pivots, lines):
            return True
        self.out.notes.append("全方向が平行。各基点が第一直線に属するか検査")
        a, d = lines[0]
        same = all([self.residual(f"K(d₁,u{j}−u₁)", self.cross(d, u-a))
                    for j, (u, _) in enumerate(lines[1:], 2)])
        if not same and not self.exact:
            raise Unverified("三直線の方向が平行で、全ての一致を確認できないため有限の共点を示せない")
        return same
