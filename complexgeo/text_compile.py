"""Compile the typed text language to an ordered Problem, never to Python source."""
from dataclasses import dataclass, field, replace
from fractions import Fraction
import re

from .model import (NEW_TYPES, SIMILARITIES, SIMILARITY_RATIOS, CoordinateFormula, ExpressionGoal,
                    Line, Problem, Point, Scalar)
from .expression_syntax import Expr
from .text_input import VARIABLES, InputError, Program, parse_text


def label(ref):
    if not isinstance(ref, tuple):
        return str(ref)
    return "(" + " ".join(ref) + ")" if len(ref) == 3 else "直線(" + ", ".join(ref) + ")"


def assumption(step):
    names = ", ".join(map(label, step.args))
    if step.op == "var":
        return f"{step.name} は任意の複素変数"
    if step.op == "realvar":
        return f"{step.name} は任意の実変数"
    if step.op == "unitvar":
        return f"{step.name} は絶対値 1 の複素変数"
    if step.op == "angle":
        return f"{step.name} は任意の実数角（同じ名前の回転で共有）"
    if step.op == "point":
        return f"{step.name} は平面上の独立な自由点"
    if step.op == "unit_points":
        return f"{names} は単位円上の自由点" + ("（互いに相異なる）" if len(step.args) > 1 else "")
    if step.op == "triangle":
        return f"{names} は非共線な三点"
    if step.op == "cyclic":
        return f"{names} は同一円上の相異なる四点"
    if step.op == "order":
        return f"{names} は相異なり、円周上で反時計回りにこの順"
    if step.op == "on_circle":
        return f"{step.name} は円 {names} 上の自由点"
    if step.op == "on_line":
        return f"{step.name} は {names} 上の自由点（直線全体、端点との一致を許す）"
    return f"{step.name} は {names} の外接円上の自由点（この宣言だけでは頂点との一致も許す）"


@dataclass
class Compiled:
    program: Program
    problem: Problem
    points: dict
    objects: dict
    origins: dict
    aliases: dict
    goals: tuple
    setup: str
    assumptions: list
    goal_input: str = ""
    shorthands: dict = field(default_factory=dict)

    def display(self, text):
        return re.sub(r"\w+", lambda m: self.aliases.get(m[0], m[0]), text)


# Only these known methods may be reached from the input language.
_BUILD = {
    "line": "line", "perp": "perp", "parallel": "parallel_through", "meet": "meet",
    "midpoint": "midpoint", "foot": "foot", "reflect": "reflect",
    "circle": "circle_through", "centered": "circle_centered", "diameter": "circle_diameter",
    "center": "center", "tangent": "tangent", "radical_axis": "radical_axis",
    "second": "second_intersection", "inc": "incenter",
    "translate": "translate", "invert": "invert", "excenter": "excenter",
}
_TARGET = {
    "direct_similar": "同じ向きの相似", "opposite_similar": "反対向きの相似",
    "similar": "向きを問わない相似",
    "equal_area": "面積の一致", "equal_product": "距離の積の一致",
    "collinear": "共線", "cyclic": "共円", "equal": "点の一致", "equal_length": "等長",
    "perpendicular": "垂直", "parallel": "平行", "concurrent": "有限点で共点",
    "on_line": "直線上", "on_circle": "円周上", "equilateral": "正三角形",
    "rectangle": "長方形",
    "tangent": "接触", "equal_scalar": "長さまたは比の一致",
}


def _names(*expressions):
    stack = list(expressions)
    while stack:
        node = stack.pop()
        if isinstance(node, Expr):
            if node.op == "name":
                yield node.args[0]
            else:
                stack.extend(node.args)


def _bindings(steps, expressions, hypotheses=()):
    """Collect only lets used by this expression, in declaration order."""
    names = set(_names(*expressions))
    premise = {n for h in hypotheses for n in _names(*h.args)}
    names.update(premise)
    definitions = []
    for step in reversed(steps):
        if step.op == "let" and step.name in names:
            names.remove(step.name)
            names.update(_names(*step.args))
            if step.name in premise:
                premise.update(_names(*step.args))
            definitions.append(step)
    return names, tuple(reversed(definitions)), frozenset(premise)


def _dependencies(program):
    """Follow the entire point/let graph, including alternating dependencies."""
    names, definitions, premise = _bindings(program.steps, program.goal.args, program.hypotheses)
    # Even a goal such as A=A must not bypass an impossible premise.
    needed = set(names).union(program.statement_outputs)
    for step in reversed(program.steps):
        if not (step.name in needed or step.other in needed):
            continue
        if step.op in ("let", "coordinate"):
            needed.update(_names(*step.args))
            continue
        args = step.args
        if step.op in ("intersection", "intersections", "contact", "contacts",
                       "common_tangent", "tangent_from"):
            args = args[:2]
        for arg in args:
            if isinstance(arg, tuple):
                needed.update(arg)
            elif isinstance(arg, str):
                needed.add(arg.lstrip("-"))
    # Keep declared orders intact, including their exact-value validation.
    # Their members are independent unit points, never guarded constructions.
    for step in program.assumptions:
        if step.op == "order":
            needed.update(step.args)
    return names, definitions, needed, premise


class _Builder:
    def __init__(self, program):
        self.program = program
        problem_class = Problem
        for s in program.steps:
            if (s.op in ("rotate", "similarity") and isinstance(s.args[-1], int)
                    and s.args[-1] % 90):
                if s.args[-1] % 30:
                    raise InputError(s.line, "未対応の回転角。30度の整数倍を指定する")
                from .rotation60 import RotationProblem
                problem_class = RotationProblem
        self.g = problem_class(search_existence=True, lazy_roots=True)
        self.objects = {}
        self.origins = {}
        self.aliases = {}
        self.shorthands = {}
        self.number = 0
        self.needed = None
        self.lets = []

    def private(self, display):
        # A source name always starts with a letter, never an underscore.
        self.number += 1
        name = f"_aux{self.number}"
        self.aliases[name] = display
        self.origins[name] = self.line
        return name

    def identifier(self, name):
        if not name.isidentifier():
            return self.private(name)
        self.origins[name] = self.line
        return name

    def reference(self, ref):
        if isinstance(ref, Fraction):
            return Scalar(ref)
        if not isinstance(ref, tuple):
            return self.objects[ref]
        args = [self.objects[n] for n in ref]
        fn = self.g.line if len(ref) == 2 else self.g.circle_through
        obj = fn(*args, name=self.private(label(ref)))
        self.shorthands[obj.name] = ref
        return obj

    def build(self, step):
        g, op, args, name = self.g, step.op, step.args, step.name
        if op == "let":
            self.lets.append(step)
            return
        if op in ("draw", "hide", "assume"):
            return
        if op in ("triangle", "cyclic", "unit_points"):
            for n in args:
                self.objects[n] = g.unit_point(self.identifier(n))
            return
        if op == "order":
            g.ccw_order(*(self.objects[n] for n in args))
            return
        if self.needed is not None and name not in self.needed and step.other not in self.needed:
            return
        key = self.identifier(name)
        if op in VARIABLES:
            # Reuse the coordinate algebra without declaring a geometric point.
            node = {"var": g.plane_point, "realvar": g.real_point, "unitvar": g.unit_point}[op](key)
        elif op == "angle":
            node = g.angle(key)
        elif op in ("intersections", "contacts"):
            single = "intersection" if op == "intersections" else "contact"
            refs = tuple(map(self.reference, args[:2]))
            for label, side in zip((name, step.other), args[2:]):
                if self.needed is None or label in self.needed:
                    self.objects[label] = g._construction(
                        single, refs, (side,), key if label == name else self.identifier(label))
            return
        elif op in SIMILARITY_RATIOS:
            node = g.similarity_ratio(*map(self.reference, args), name=key,
                                      strict=op == "strict_similarity_ratio")
        elif op in NEW_TYPES or op in ("intersection", "unique_intersection", "chord_midpoint"):
            size = 4 if op == "distance_ratio" else 2
            refs = tuple(map(self.reference, args[:size]))
            node = g._construction(op, refs, args[size:], key)
        elif op == "on":
            node = g.unit_point(key)
        elif op == "point":
            node = g.plane_point(key)
        elif op == "coordinate":
            names, definitions, _ = _bindings(self.lets, args)
            names = tuple(sorted(names))
            formula = CoordinateFormula(args[1], step.line, args[0], names, definitions)
            node = g._coordinate_point(tuple(self.objects[n] for n in names), formula, key)
        elif op == "on_line":
            parameter = g.real_point("_t_" + key)
            node = g.point_on_line(self.reference(args[0]), parameter, name=key)
        elif op == "on_circle":
            w = self.reference(args[0])
            # Multiplication by an independent unit complex number covers the full
            # circumference, including the selected starting point.
            center = g.center(w) if w.op == "circle_centered" else g.center(
                w, self.private(f"中心({w})"))
            theta = g.angle("_angle_" + key)
            node = g.rotate(w.rim_point, center, theta, name=key)
        elif op in ("rotate", "similarity"):
            p, center = map(self.reference, args[:2])
            if op == "similarity":
                p = g.dilate(p, center, args[2], self.private(f"{name}の回転前"))
            angle = args[-1]
            if isinstance(angle, int):
                angle = g.deg(angle)
            else:
                turn = self.objects[angle.lstrip("-")]
                angle = -turn if angle.startswith("-") else turn
            node = g.rotate(p, center, angle, name=key)
        elif op == "circumcenter":
            node = g.center(self.reference(args), name=key)
        elif op == "orthocenter":
            a, b, c = args
            u = g.perp(self.objects[a], self.reference((b, c)), self.private(f"{a}からの高さ"))
            v = g.perp(self.objects[b], self.reference((c, a)), self.private(f"{b}からの高さ"))
            node = g.meet(u, v, name=key)
        elif op in ("divide", "external_divide"):
            a, b, m, n = args
            node = g.divide(self.objects[a], self.objects[b], m, n, name=key,
                            external=op == "external_divide")
        elif op == "perp_bisector":
            middle = g.midpoint(*(self.objects[x] for x in args), self.private(f"{name}の中点"))
            node = g.perp(middle, self.reference(args), name=key)
        elif op == "centroid":
            a, b, c = map(self.reference, args)
            mid = g.midpoint(a, b, self.private(f"{a}, {b} の中点"))
            node = g.dilate(mid, c, Fraction(2, 3), name=key)
        elif op == "dilate":
            node = g.dilate(self.reference(args[0]), self.reference(args[1]), args[2], name=key)
        elif op == "point_reflect":
            node = g.rotate(*map(self.reference, args), g.deg(180), name=key)
        elif op == "compass":
            p, a, b = map(self.reference, args)
            rim = g.translate(p, a, b, self.private(f"{name}の半径の終点"))
            node = g.circle_centered(p, rim, name=key)
        elif op in ("internal_bisector", "external_bisector"):
            # The notation ABC has vertex B. The public API takes the vertex first.
            a, b, c = map(self.reference, args)
            node = getattr(g, op)(b, a, c, name=key)
        elif op == "arc_midpoint":
            b, c, a = map(self.reference, args)
            node = g.arc_midpoint(b, c, avoid=a, name=key)
        else:
            fn = getattr(g, _BUILD[op])
            node = fn(*(self.reference(x) for x in args), name=key)
        self.objects[name] = node

    def target(self, goal):
        self.line = goal.line
        title = f"{', '.join(map(label, goal.args))}　{_TARGET[goal.op]}"
        if goal.op == "equal_area":
            n = len(goal.args) // 2
            title = f"面積({' '.join(goal.args[:n])}) = 面積({' '.join(goal.args[n:])})"
        if goal.op == "equal_product":
            ab, cd, ef, gh = (f"距離({p}, {q})" for p, q in zip(goal.args[::2], goal.args[1::2]))
            title = f"{ab} × {cd} = {ef} × {gh}"
        if goal.op in SIMILARITIES:
            left = ', '.join(goal.args[:3])
            right = ', '.join(goal.args[3:])
            title = f"{left} → {right}　{_TARGET[goal.op]}"
        args = tuple(self.reference(x) for x in goal.args)
        if goal.op == "tangent":
            op = "tangent_line" if isinstance(args[0], Line) else "tangent_circles"
            target = self.g._goal(op, args)
        elif goal.op == "equal_scalar":
            op = "equal_ratio" if isinstance(args[1], Scalar) else "equal_scalar"
            target = self.g._goal(op, args)
        elif goal.op in ("equilateral", "rectangle", *SIMILARITIES):
            title += "（strict・退化を除く）" if goal.strict else "（退化を許す）"
            target = getattr(self.g, goal.op)(*args, strict=goal.strict)
        else:
            target = getattr(self.g, goal.op)(*args)
        return title, target

    def compile(self, *, coordinates_only=False):
        program = self.program
        expression = not coordinates_only and program.goal.op in ("expression", "calculate")
        if expression:
            names, definitions, self.needed, premise = _dependencies(program)
        for step in program.steps:
            self.line = step.line
            self.build(step)
        # Let names belong to the source namespace but have no geometry node.
        self.g._proof_lets = {step.name for step in self.lets}
        # Every explicitly declared unit vertex is distinct, including vertices
        # on separate lines. Apply this only after their definitions exist.
        assumptions = [s for s, _ in program.assumption_groups()]
        for s in assumptions:
            if s.op in ("triangle", "cyclic", "unit_points") and len(s.args) > 1:
                if not any(t.op == "order" and set(s.args) <= set(t.args) for t in assumptions):
                    self.g.distinct(*(self.objects[n] for n in s.args))
        if expression:
            refs = tuple(n for n in self.objects if n in names)
            title = program.goal.args[-1]
            target = ExpressionGoal(title, "expression", tuple(self.objects[n] for n in refs),
                                    self.g, refs, definitions, program.goal, program.hypothesis, premise,
                                    program.hypotheses[1:])
            goals = ((title, target),)
        else:
            goals = () if coordinates_only else (self.target(program.goal),)
        base = program.unit or next((s for s in program.steps if s.op in ("triangle", "cyclic", "unit_points")), None)
        setup = "自動選択　複素平面上の自由点を独立に置く（単位円の指定なし）"
        if base and base.op == "unit_points":
            setup = "単位円（中心 0、半径 1）"
        elif base:
            method = "指定" if program.unit else "自動選択"
            setup = f"{method}　({' '.join(base.args[:3])}) の外接円を単位円に正規化（中心 0、半径 1）"
        variables = {s.name for s in program.steps if s.op in VARIABLES}
        if variables and not base:
            setup = "複素平面"
        points = {n: obj for n, obj in self.objects.items()
                  if isinstance(obj, Point) and n not in variables}
        self.g._required_points = tuple(points[n] for n in program.statement_outputs if n in points)
        assumptions = [assumption(s) for s in assumptions
                       if s.name is None or s.name in self.objects]
        assumptions.extend("assume " + h.args[-1] for h in program.hypotheses)
        return Compiled(program, self.g, points, self.objects, self.origins, self.aliases,
                        goals, setup, assumptions, shorthands=self.shorthands)


def compile_text(source, *, coordinates_only=False, construction_mode="legacy", _program=None):
    """Compile one goal as before, or a tuple of independent compiled goals."""
    program = _program or parse_text(source, require_goal=not coordinates_only,
                                     construction_mode=construction_mode)
    if program.more_goals and not coordinates_only:
        return tuple(compile_program(source, program, goal) for goal in program.goals)
    return compile_program(source, program, program.goal, coordinates_only)


def compile_program(source, program, goal, coordinates_only=False):
    """Share immutable syntax, never the builder, guards or proof state."""
    program = replace(program, goal=goal, more_goals=())
    if goal and goal.op == "error":
        raise InputError(goal.line, goal.args[1])
    if goal and goal.op == "calculate" and not coordinates_only and not program.hypothesis:
        # Use the checked coordinate evaluator. The expression is never a premise.
        output = replace(program.goal, op="coordinate", provenance="aux")
        program = replace(program, steps=program.steps + (output,))
        coordinates_only = True
    compiled = _Builder(program).compile(coordinates_only=coordinates_only)
    if program.goal:
        compiled.goal_input = source.splitlines()[program.goal.line-1].partition("#")[0].strip()
    return compiled
