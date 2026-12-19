"""Read ordered, typed geometry instructions without evaluating Python."""
from dataclasses import dataclass, replace
from fractions import Fraction
from itertools import combinations
import re
from typing import Optional

from .expression_syntax import Expr, NAME, parse_expression
from .model import SIMILARITIES, SIMILARITY_RATIOS
from .unit import extension


VARIABLES = ("var", "realvar", "unitvar")


# Accepted spelling -> stable operation. Only look up command tokens.
ALIASES = {
    "var_real": "realvar", "var_unit": "unitvar", "angle_directed": "dangle",
    "real_var": "realvar", "unit_var": "unitvar",
    "bisector_internal": "internal_bisector", "bisector_external": "external_bisector",
    "bisector_perp": "perp_bisector", "divide_external": "external_divide",
    "reflect_point": "point_reflect", "midpoint_arc": "arc_midpoint",
    "midpoint_chord": "chord_midpoint", "circle_center": "centered",
    "circle_diameter": "diameter", "tangent_common": "common_tangent",
    "contact_unique": "unique_contact", "intersection_unique": "unique_intersection",
    "similar_direct": "direct_similar", "similar_opposite": "opposite_similar",
    "similarity_ratio_strict": "strict_similarity_ratio",
}


class InputError(ValueError):
    def __init__(self, line, message):
        super().__init__(message)
        self.line = line


@dataclass(frozen=True)
class Step:
    """A reference is a name, or a tuple of points for a shorthand line/circle."""
    line: int
    op: str
    args: tuple
    name: Optional[str] = None
    strict: bool = False
    other: Optional[str] = None
    provenance: str = "unknown"


@dataclass(frozen=True)
class Program:
    steps: tuple
    unit: Optional[Step]
    goal: Optional[Step]
    more_goals: tuple = ()

    @property
    def goals(self):
        return (self.goal, *self.more_goals) if self.goal else ()

    @property
    def hypotheses(self):
        return tuple(s for s in self.steps if s.op == "assume")

    @property
    def statement_outputs(self):
        """Outputs of statement constructions, including any mode defaults."""
        return tuple(n for s in self.steps
                     if s.provenance == "problem" and s.op not in ("let", "angle", *VARIABLES)
                     for n in (s.name, s.other) if n is not None)

    @property
    def hypothesis(self):
        """The explicit equation is separate from construction assumptions."""
        return next((s for s in self.steps if s.op == "assume"), None)

    @property
    def assumptions(self):
        return tuple(s for s in self.steps
                     if s.op in ("triangle", "cyclic", "unit_points", "point", "on", "on_circle",
                                 "on_line", "order", "angle", *VARIABLES))

    def assumption_groups(self):
        """Collect free unit vertices across rows without exposing names early."""
        assumptions = self.assumptions
        units = [s for s in assumptions if s.op == "unit_points"]
        for step in assumptions:
            if step.op != "unit_points" or len(units) == 1:
                yield step, (step.line,)
            elif step is units[0]:
                names = tuple(n for s in units for n in s.args)
                yield replace(step, args=names), tuple(s.line for s in units)


POINT, LINE, CIRCLE = "点", "直線", "円"
EXPRESSION = "中間式"
ANGLE, LENGTH, LENGTH_RATIO = "実数角", "長さ", "距離の比"
LINE_OR_CIRCLE = (LINE, CIRCLE)
POINT_OR_CIRCLE = (POINT, CIRCLE)
DEGREES = "整数度または宣言済みの角"
RATIO = "正整数"
SCALE = "非零の有理数"
NONNEGATIVE = "非負の有理数"
ALONG = ("forward", "backward")
SIDE = ("left", "right")
FAMILY = ("external", "internal")
COMMON_SIDE = (*SIDE, "unique")

# Result type followed by the argument types. No positional inference from labels.
_CONSTRUCTIONS = {
    **{op: (LENGTH_RATIO,) + (POINT,) * 6 for op in SIMILARITY_RATIOS},
    "line": (LINE, POINT, POINT),
    "perp": (LINE, POINT, LINE),
    "parallel": (LINE, POINT, LINE),
    "meet": (POINT, LINE, LINE),
    "midpoint": (POINT, POINT, POINT),
    "foot": (POINT, POINT, LINE),
    "reflect": (POINT, POINT, LINE),
    "circle": (CIRCLE, POINT, POINT, POINT),
    "centered": (CIRCLE, POINT, POINT),
    "diameter": (CIRCLE, POINT, POINT),
    "center": (POINT, CIRCLE),
    "tangent": (LINE, CIRCLE, POINT),
    "radical_axis": (LINE, POINT_OR_CIRCLE, POINT_OR_CIRCLE),
    "second": (POINT, LINE_OR_CIRCLE, CIRCLE, POINT),
    "circumcenter": (POINT, POINT, POINT, POINT),
    "orthocenter": (POINT, POINT, POINT, POINT),
    "inc": (POINT, POINT, POINT, POINT),
    "rotate": (POINT, POINT, POINT, DEGREES),
    "divide": (POINT, POINT, POINT, RATIO, RATIO),
    "external_divide": (POINT, POINT, POINT, RATIO, RATIO),
    "perp_bisector": (LINE, POINT, POINT),
    "centroid": (POINT, POINT, POINT, POINT),
    "point_reflect": (POINT, POINT, POINT),
    "translate": (POINT, POINT, POINT, POINT),
    "dilate": (POINT, POINT, POINT, SCALE),
    "compass": (CIRCLE, POINT, POINT, POINT),
    "invert": (POINT, POINT, CIRCLE),
    "internal_bisector": (LINE, POINT, POINT, POINT),
    "external_bisector": (LINE, POINT, POINT, POINT),
    "excenter": (POINT, POINT, POINT, POINT),
    "arc_midpoint": (POINT, POINT, POINT, POINT),
    "intersections": (POINT, LINE_OR_CIRCLE, CIRCLE, SIDE, SIDE),
    "intersection": (POINT, LINE_OR_CIRCLE, CIRCLE, SIDE),
    "unique_intersection": (POINT, LINE_OR_CIRCLE, CIRCLE),
    "chord_midpoint": (POINT, LINE_OR_CIRCLE, CIRCLE),
    "contacts": (POINT, CIRCLE, POINT, SIDE, SIDE),
    "contact": (POINT, CIRCLE, POINT, SIDE),
    "unique_contact": (POINT, CIRCLE, POINT),
    "tangent_from": (LINE, CIRCLE, POINT, SIDE),
    "polar": (LINE, CIRCLE, POINT),
    "pole": (POINT, CIRCLE, LINE),
    "common_tangent": (LINE, CIRCLE, CIRCLE, FAMILY, COMMON_SIDE),
    "similarity": (POINT, POINT, POINT, SCALE, DEGREES),
    "distance": (LENGTH, POINT, POINT),
    "distance_ratio": (LENGTH_RATIO, POINT, POINT, POINT, POINT),
}

_GOALS = {
    **{op: (POINT,) * 6 for op in SIMILARITIES},
    "equal": (POINT, POINT),
    "equal_length": (POINT,) * 4,
    "equal_area": (POINT,) * 6,
    "equal_product": (POINT,) * 8,
    "parallel": (LINE, LINE),
    "perpendicular": (LINE, LINE),
    "concurrent": (LINE,) * 3,
    "cyclic": (POINT,) * 4,
    "on_line": (POINT, LINE),
    "on_circle": (POINT, CIRCLE),
    "collinear": (POINT,) * 3,
    "equilateral": (POINT,) * 3,
    "rectangle": (POINT,) * 4,
    "tangent": (LINE_OR_CIRCLE, CIRCLE),
}


def _splits(token, size, points):
    """Enumerate only splits into already defined point labels."""
    if size == 1:
        if token in points:
            yield (token,)
        return
    for name in points:
        if token.startswith(name):
            for tail in _splits(token[len(name):], size-1, points):
                yield (name, *tail)


class _Reader:
    def __init__(self):
        self.line = 1
        self.kinds = {}
        self.points = set()
        self.unit_points = set()
        self.unit_vertices = set()  # Explicit unit rows only. P on (ABC) can coincide with A.
        self.triples = {}
        self.distinct = set()
        self.orders = []
        self.steps = []
        self.goal = self.unit = None
        self.has_hypothesis = False

    def require(self, valid, message):
        if not valid:
            raise InputError(self.line, message)

    def introduce(self, name, kind, *, unit=False):
        self.require(re.fullmatch(NAME, name),
                     f"名前「{name}」は英字で始め、英数字、下線、末尾のプライムを使う")
        if name in self.kinds:
            raise InputError(self.line, f"{self.kinds[name]} {name} は定義済み。名前が重複している")
        self.kinds[name] = kind
        if kind == POINT:
            self.points.add(name)
        if unit:
            self.unit_points.add(name)

    def split(self, token, count):
        choices = _splits(token, count, self.points)
        result = next(choices, None)
        self.require(result is not None, f"「{token}」に未定義の点があるか、点の個数が違う")
        self.require(next(choices, None) is None, f"「{token}」の点名の分割が曖昧")
        return result

    def circle(self, token):
        self.require(token.endswith(")"), "円は (ABC) の形で指定する")
        raw = token[1:-1].strip()
        parts = tuple(a.strip() for a in raw.split(",")) if "," in raw else raw.split()
        if len(parts) == 1:
            return self.split(raw, 3)
        return self.arguments("円", parts, (POINT,) * 3)

    def reference(self, token, expected):
        kinds = expected if isinstance(expected, tuple) else (expected,)
        if token in self.kinds:
            if (LINE in kinds or CIRCLE in kinds) and next(_splits(token, 2, self.points), None):
                raise InputError(self.line, f"「{token}」は定義済みの名前と直線の略記が曖昧")
            actual = self.kinds[token]
            self.require(actual in kinds,
                         f"「{token}」は{actual}。ここには{'または'.join(kinds)}が必要")
            return token
        if token.startswith("("):
            self.require(CIRCLE in kinds, f"「{token}」は円。ここには{'または'.join(kinds)}が必要")
            return self.circle(token)
        if LINE in kinds:
            return self.split(token, 2)
        raise InputError(self.line, f"{'/'.join(kinds)} {token} は未定義")

    def argument(self, token, kind):
        if kind in (SIDE, ALONG, FAMILY, COMMON_SIDE):
            self.require(token in kind, f"「{token}」は無効。{' または '.join(kind)} を指定する")
            return token
        if kind == DEGREES and not re.fullmatch(r"[+-]?[0-9]+", token):
            self.reference(token.removeprefix("-"), ANGLE)
            return token
        if kind in (DEGREES, RATIO, SCALE, NONNEGATIVE):
            # Fraction also accepts decimal and exponential notation. The shared
            # input language accepts only integers and ratios of integers.
            rational = kind in (SCALE, NONNEGATIVE)
            pattern = r"[+-]?[0-9]+(?:/[0-9]+)?" if rational else r"[+-]?[0-9]+"
            self.require(re.fullmatch(pattern, token), f"「{token}」は{kind}で指定する")
            try:
                number = Fraction(token) if rational else int(token)
            except ZeroDivisionError as exc:
                raise InputError(self.line, "分母は零にできない") from exc
            except ValueError as exc:
                raise InputError(self.line, "数値の桁数が多すぎる") from exc
            if kind == SCALE:
                self.require(number, "倍率は零にできない")
            if kind == NONNEGATIVE:
                self.require(number >= 0, "距離の比は非負の有理数で指定する")
            if kind == RATIO:
                self.require(number > 0, "内分・外分の比は正整数で指定する")
            return number
        return self.reference(token, kind)

    def arguments(self, op, args, kinds):
        self.require(len(args) == len(kinds), f"{op} の引数は {len(kinds)} 個必要")
        return tuple(self.argument(a, k) for a, k in zip(args, kinds))

    def check_unit(self, names):
        for name in names:
            self.require(name in self.unit_points, f"{name} は基準円上の自由点ではない")
        self.require(len(set(names)) == len(names), "同じ頂点名が重複している")

    def base_circle(self, ref):
        triple = ref if isinstance(ref, tuple) else self.triples.get(ref)
        if triple and all(p in self.unit_points for p in triple):
            if all(frozenset(pair) in self.distinct for pair in combinations(triple, 2)):
                return triple
        return None

    def is_line(self, ref):
        return self.kinds.get(ref) == LINE or isinstance(ref, tuple) and len(ref) == 2

    def construct(self, name, op, args, other=None):
        op = ALIASES.get(op, op)
        if op == "incenter":
            op = "inc"
        self.require(op in _CONSTRUCTIONS, f"未対応の作図「{op}」")
        pair = op in ("intersections", "contacts")
        self.require(pair == (other is not None), f"{op} の出力名は {2 if pair else 1} 個必要")
        kind, *signature = _CONSTRUCTIONS[op]
        if op in ("intersection", "intersections"):
            # Only lines have a forward/backward order. Two circles use
            # the oriented line from the first center to the second.
            objs = self.arguments(op, args[:2], signature[:2])
            choice = ALONG if self.is_line(objs[0]) else SIDE
            args = objs + self.arguments(op + " の向き", args[2:], (choice,) * (len(signature)-2))
        elif op in ("foot", "reflect", "perp", "parallel") and len(args) == 3:
            # Explicitly separated endpoints, including the old foot P B C.
            p, a, b = self.arguments(op, args, (POINT,) * 3)
            args = (p, (a, b))
        else:
            args = self.arguments(op, args, signature)
        if op == "radical_axis":
            self.require(any(self.kinds.get(a) != POINT for a in args),
                         "根軸には2円、または点と円を指定する")
        if op in ("inc", "excenter", "internal_bisector", "external_bisector"):
            self.require(len(set(args)) == 3, "同じ頂点名が重複している")
        if op == "arc_midpoint":
            self.check_unit(args)
        self.introduce(name, kind)
        if pair:
            self.require(args[-1] != args[-2], "二つの出力には異なる向きを指定する")
            self.introduce(other, kind)
        if op == "circle":
            self.triples[name] = args
        return Step(self.line, op, args, name, other=other)

    def on(self, name, args):
        ref, = self.arguments("on", args, (LINE_OR_CIRCLE,))
        if self.is_line(ref):
            self.introduce(name, POINT)
            return Step(self.line, "on_line", (ref,), name)
        triple = self.base_circle(ref)
        self.introduce(name, POINT, unit=bool(triple))
        if triple:
            return Step(self.line, "on", triple, name)
        return Step(self.line, "on_circle", (ref,), name)

    def target(self, args):
        strict = args[:1] == ("strict",)
        if strict:
            args = args[1:]
        self.require(args, "prove の証明目標がない")
        op = "rectangle" if args[0] == "rect" else args[0]
        op = ALIASES.get(op, op)
        self.require(op in _GOALS, f"未対応の証明目標「{op}」")
        self.require(not strict or op in ("rectangle", "equilateral", *SIMILARITIES),
                     "strict は rectangle、equilateral または三角形の相似に指定する")
        if op == "equal" and len(args) == 3:
            lhs, rhs = args[1:]
            kind = self.kinds.get(lhs)
            if kind in (LENGTH, LENGTH_RATIO):
                if kind == LENGTH_RATIO and re.match(r"[+-]?[0-9]", rhs):
                    rhs = self.argument(rhs, NONNEGATIVE)
                else:
                    rhs = self.reference(rhs, kind)
                return Step(self.line, "equal_scalar", (lhs, rhs))
        signature = _GOALS[op]
        if op == "equal_area":
            self.require(len(args) in (7, 9), "equal_area は三角形2組の6点または四角形2組の8点を指定する")
            signature = (POINT,) * (len(args)-1)
        return Step(self.line, op, self.arguments(op, args[1:], signature), strict=strict)

    def triple(self, op, parts):
        if len(parts) == 1:
            return self.split(parts[0], 3)
        if "," in parts:
            self.require(len(parts) == 5 and parts[1::2] == [",", ","],
                         f"{op} の3点をコンマで区切る")
            parts = parts[::2]
        return self.arguments(op, parts, (POINT,) * 3)

    def expression(self, source, *, goal=False):
        def reference(name):
            if name == "i" and name not in self.kinds:
                return Expr("imaginary", ())
            return self.reference(name, (POINT, EXPRESSION))

        try:
            return parse_expression(source, reference, goal=goal, triple=self.triple)
        except InputError:
            raise
        except ValueError as exc:
            raise InputError(self.line, str(exc)) from exc

    def expression_goal(self, source):
        args = self.expression(source, goal=True)
        # Preserve the existing orientation-independent comparison.
        op, left, right, _ = args
        if op == "=" and left.op == right.op == "area" and not self.has_hypothesis:
            names = tuple(p.args[0] for side in (left, right) for p in side.args)
            return Step(self.line, "equal_area", names)
        return Step(self.line, "expression", args)

    def set_goal(self, step):
        if self.has_hypothesis and step.op != "calculate":
            self.require(step.op == "expression" and step.args[0] in ("=", "real"),
                         "assume を使うときの証明は prove f = g または prove real(f) に限る")
        self.goal = step

    def read(self, text):
        # Keep the complete expression (including nested parentheses) out of
        # the geometry shorthand tokenizer. Bind the name only after parsing.
        coordinate = re.fullmatch(rf"({NAME})\s*=\s*point\b(.*)", text)
        if coordinate:
            name, source = coordinate.groups()
            source = source.strip()
            expr = self.expression(source)
            self.introduce(name, POINT)
            self.steps.append(Step(self.line, "coordinate", (expr, source), name))
            return
        # Keep "let", "assume" and "prove" available as construction names, including
        # the two-output commands. Parse expressions before geometry shorthands.
        if re.match(r"calculate(?:\s|$)", text):
            body = text[len("calculate"):].strip()
            pair = re.match(rf"{NAME}\s*=\s*(?:intersections|contacts)\b", body)
            if not pair and not body.startswith("=") and not _on_reference(body):
                self.require(body, "calculate の後に式を指定する")
                name = "CalculationResult"
                while name in self.kinds:
                    name += "_"
                self.set_goal(Step(self.line, "calculate", (self.expression(body), body), name))
                return
        if text.startswith(("let", "assume", "prove")):
            head, *rest = text.split(maxsplit=1)
            body = rest[0] if rest else ""
            pair = re.match(rf"{NAME}\s*=\s*(?:intersections|contacts)(?:\s+[A-Za-z]|\s*\()", body)
            if not pair and not body.startswith("="):
                if head == "assume" and not _on_reference(body):
                    self.require(body.count("=") == 1 and not re.search(r"[!<>]", body),
                                 "assume は assume f = g の形で等式を一つ指定する")
                    premise = self.expression(body, goal=True)
                    self.require(premise[0] == "=", "assume には複素数式の等式を指定する")
                    self.steps.append(Step(self.line, "assume", premise))
                    self.has_hypothesis = True
                    return
                if head == "let" and not _on_reference(body):
                    name, equals, source = body.partition("=")
                    self.require(equals and name.strip(), "let は let u = 式 の形で指定する")
                    self.require(name.strip() != "i", "i は虚数単位なので、let には別の名前を使ってください")
                    expr = self.expression(source.strip())
                    self.introduce(name.strip(), EXPRESSION)
                    self.steps.append(Step(self.line, "let", (expr,), name.strip()))
                    return
                if head == "prove" and (re.search(r"[=!<>]", body) or re.match(r"real\s*\(", body)):
                    self.set_goal(self.expression_goal(body))
                    return
        # Keep (A B C) together. A single '=' can touch its operands.
        head, *args = re.findall(r"\([^()]*\)|[^()=\s]+|[()=]", text)
        args = tuple(args)
        if args[:1] == ("=",):
            self.require(len(args) >= 2, "作図命令がない")
            step = self.construct(head, args[1], args[2:])
        elif args[1:2] == ("=",):
            self.require(len(args) >= 3, "作図命令がない")
            step = self.construct(head, args[2], args[3:], other=args[0])
        elif args[:1] == ("on",) and len(args) == 2:
            step = self.on(head, args[1:])
        elif head in ("triangle", "cyclic") or (
                head == "unit" and args and
                (len(args) > 1 or (self.kinds.get(args[0]) != CIRCLE and not args[0].startswith("(")))):
            # A known circle or a parenthesized triple selects a normalization below.
            if head != "unit":
                count = 3 if head == "triangle" else 4
                self.require(len(args) == count, f"{head} は {count} 点を定義する")
            self.require(not self.unit_points or head == "unit" and self.unit_vertices,
                         "基準の点を複数行に分けて定義する場合は、各行に unit を使う")
            for point in args:
                self.introduce(point, POINT, unit=True)
                if head == "unit":
                    self.distinct.update(frozenset((point, n)) for n in self.unit_vertices)
                    self.unit_vertices.add(point)
            if head != "unit":
                self.distinct.update(map(frozenset, combinations(args, 2)))
            step = Step(self.line, "unit_points" if head == "unit" else head, args)
        elif head in ("point", "angle", *VARIABLES) or ALIASES.get(head) in VARIABLES:
            head = ALIASES.get(head, head)
            if head in VARIABLES:
                self.require(args, f"{head} は名前を一つ以上指定する")
                for name in args:
                    self.introduce(name, EXPRESSION)
                    self.steps.append(Step(self.line, head, (), name))
                return
            self.require(len(args) == 1, f"{head} は名前を一つ指定する")
            self.introduce(args[0], {"point": POINT, "angle": ANGLE}.get(head, EXPRESSION))
            step = Step(self.line, head, (), args[0])
        elif head == "order":
            self.require(len(args) >= 3, "order は3点以上の反時計回りの順を指定する")
            self.arguments(head, args, (POINT,) * len(args))
            self.check_unit(args)
            self.orders.append(args)
            try:
                extension(self.orders)
            except ValueError as exc:
                raise InputError(self.line, str(exc)) from exc
            self.distinct.update(map(frozenset, combinations(args, 2)))
            step = Step(self.line, head, args)
        elif head == "unit":
            self.require(self.unit is None, "unit の指定が重複。座標設定は一件だけ")
            ref, = self.arguments(head, args, (CIRCLE,))
            triple = self.base_circle(ref)
            self.require(triple, "基準円上で相異なると確認できる三点を指定する")
            self.unit = Step(self.line, head, triple)
            return
        elif head in ("draw", "hide"):
            self.require(args, f"{head} の対象がない")
            if args[0] in ("segment", "ray"):
                refs = (args[0], *self.arguments(args[0], args[1:], (POINT, POINT)))
            else:
                refs = tuple(self.reference(t, (POINT, LINE, CIRCLE)) for t in args)
            step = Step(self.line, head, refs)
        elif head == "prove":
            self.set_goal(self.target(args))
            return
        else:
            raise InputError(self.line, f"未対応の命令または書式「{head}」")
        self.steps.append(step)


def _construction(step):
    # Only the user's own geometry can receive an implicit declaration.
    if step.op in ("coordinate", "on", "on_line", "on_circle"):
        return True
    return step.op in _CONSTRUCTIONS and _CONSTRUCTIONS[step.op][0] in (POINT, LINE, CIRCLE)


def _on_reference(body):
    # A name can contain primes in the middle of a compact two-point line.
    # In "calculate on + 1", however, on is a scalar, not a construction.
    return re.fullmatch(r"on(?:\s+[A-Za-z][A-Za-z0-9_'′]*|\s*\([^()=]*\))", body)


def _goal_kind(text):
    # A construction may itself be named prove or calculate.
    head, *rest = text.split(maxsplit=1)
    body = rest[0] if rest else ""
    if head in ("prove", "calculate") and not (
            body.startswith("=") or _on_reference(body)
            or re.match(rf"{NAME}\s*=\s*(?:intersections|contacts)(?:\s+[A-Za-z]|\s*\()", body)):
        return head
    return None


def parse_text(source, *, require_goal=True, construction_mode="legacy", _recover_goals=False):
    if not isinstance(construction_mode, str) or construction_mode not in ("legacy", "problem", "strict"):
        raise InputError(1, "construction_mode は legacy / problem / strict のいずれかを指定する")
    if not isinstance(source, str):
        raise InputError(1, "入力には文字列が必要")
    reader = _Reader()
    goals = []
    for number, row in enumerate(source.splitlines(), 1):
        command, _, comment = row.partition("#")
        text = command.strip()
        if text:
            reader.line = number
            kind = _goal_kind(text)
            reader.require(not goals or kind, "prove / calculate の後に作図や仮定は置けない")
            if kind:
                reader.goal = None
                try:
                    reader.read(text)
                    reader.require(reader.goal is not None, "目標を指定する")
                    if construction_mode == "problem" and re.search(r"(?:^|[\s#])[@＠]", comment.strip()):
                        raise InputError(number, "# @problem と # @aux は作図命令の行末に指定する")
                    goals.append(reader.goal)
                except InputError as exc:
                    if not _recover_goals:
                        raise
                    goals.append(Step(number, "error", (kind, str(exc))))
                continue
            reader.read(text)
        step = reader.steps[-1] if reader.steps and reader.steps[-1].line == number else None
        tag = comment.strip()
        if construction_mode == "problem":
            # A misspelled opt-out must not turn a helper into a premise.
            if tag in ("@problem", "@aux"):
                if step is None or not _construction(step):
                    raise InputError(number, "# @problem と # @aux は作図命令の行末に指定する")
            elif re.search(r"(?:^|[\s#])[@＠]", tag):
                raise InputError(number, "作図の指定は行末に # @problem または # @aux を一つだけ書く")
            elif step is not None and _construction(step):
                tag = "@problem"
        if step is not None and tag in ("@problem", "@aux"):
            reader.steps[-1] = replace(step, provenance=tag[1:])
    if require_goal:
        reader.require(goals, "最後に prove または calculate を指定する")
    return Program(tuple(reader.steps), reader.unit, goals[0] if goals else None, tuple(goals[1:]))
