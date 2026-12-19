"""Ordered coordinate rules. Match construction data only, never the goal."""
from dataclasses import dataclass
from typing import TYPE_CHECKING, Callable, Optional

import sympy as sp

from .model import Circle, Line, Node, Point

if TYPE_CHECKING:
    from .engine import Run


@dataclass(frozen=True)
class Evidence:
    reason: str
    point: Optional[Point] = None


@dataclass(frozen=True)
class Method:
    name: str
    match: Callable[[Node], Optional[Evidence]]
    # One call returns the expanded and local expressions, in that order.
    compute: Callable[["Run", Node, Evidence], tuple[sp.Expr, sp.Expr]]


@dataclass(frozen=True)
class Selection:
    operation: str
    name: str
    reason: str


def given_center(circle):
    if circle.op == "circle_centered":
        p = circle.args[0]
        return Evidence(f"定義で中心に {p} を指定", p)


def diameter(circle):
    if circle.op == "circle_diameter":
        a, b = circle.args
        return Evidence(f"直径の両端 {a}, {b} の中点が中心")


def unit_circle(circle):
    if circle.op == "circle_through" and all(p.op == "unit" for p in circle.args):
        names = ", ".join(p.name for p in circle.args)
        return Evidence(f"{names} は単位円上。G の非共線性から三点相異、中心は原点")


def three_points(circle):
    if circle.op == "circle_through":
        return Evidence("G で三点が非共線。二辺の垂直二等分線の連立方程式を解く")


def anchors(line):
    """Only points known to lie on this line once its domain is validated."""
    if line.op == "line":
        return line.args
    if line.op in ("parallel_through", "perp"):
        return line.args[:1]
    if line.op == "tangent":
        return (line.args[1],)
    if line.op == "radical_axis":
        w, v = line.args
        first = (w,) if isinstance(w, Point) else w.rim_points
        second = (v,) if isinstance(v, Point) else v.rim_points
        return tuple(p for p in first if p in second)
    return ()


def shared_point(node):
    first, second = node.args

    def lies_on(p, line):
        if p in anchors(line):
            return True
        if p.op == "foot":
            return p.args[1] is line
        if p.op == "meet":
            return line in p.args
        if p.op == "second_intersection":
            first, second, _ = p.args
            return first is line or (line.op == "radical_axis"
                                     and {first, second} == set(line.args))
        if p.op == "midpoint":
            return all(q in anchors(line) for q in p.args)
        return False

    for source, other in ((first, second), (second, first)):
        for p in anchors(source):
            if lies_on(p, other):
                return Evidence(f"{first}, {second} は定義から {p} を通り、G で交点が一意", p)


def two_lines(node):
    return Evidence("G で方向の行列式が非零。二直線の連立方程式を解く")


def contact(line):
    w, p = line.args
    return Evidence(f"{p} は {w} 上。{p} を通り半径に垂直な直線", p)


def equal_powers(line):
    return Evidence("二中心は相異なる。方べきの差から基点を求め、中心を結ぶ直線に垂直")


def known_chord(node):
    line, circle, p = node.args
    if line.op == "line" and p in line.args and all(q in circle.rim_points for q in line.args):
        a, b = line.args
        other = b if p is a else a
        return Evidence(f"弦の両端が {a}, {b} なので {p} と異なる交点は {other}", other)


def line_circle(node):
    if isinstance(node.args[0], Line):
        return Evidence("既知の交点を通る割線。中心からの垂足が弦の中点")


def two_circles(node):
    if isinstance(node.args[0], Circle):
        return Evidence("相異なる二中心を結ぶ直線に関して共通点を鏡映。非接触なので別の点")


def use_point(run, target, evidence):
    p = evidence.point
    return run.point(p), run.point(p, local=True)


def midpoint(run, circle, evidence):
    a, b = circle.args
    return tuple((run.point(a, local) + run.point(b, local))/2 for local in (False, True))


def origin(run, circle, evidence):
    return sp.S.Zero, sp.S.Zero


def general_center(run, circle, evidence):
    """Subtract the equation for A from those for B and C (tria math, Thm 2.17)."""
    def formula(local):
        a, b, c = (run.point(p, local) for p in circle.args)
        u, v = b-a, c-a
        det = run.cross(u, v) if local else run.denominators[circle]
        return ((run.norm(b)-run.norm(a))*v - (run.norm(c)-run.norm(a))*u)/(2*sp.I*det)

    return formula(False), formula(True)


def general_meet(run, node, evidence):
    def formula(local):
        first, second = node.args
        u, d = run.line_data(first, local)
        v, e = run.line_data(second, local)
        det = run.cross(d, e) if local else run.denominators[node]
        return u + d*run.cross(v-u, e)/det

    return formula(False), formula(True)


def axis_base(run, line, evidence):
    """A point of equal powers on the line of centers, even for disjoint circles."""
    w, v = line.args

    def formula(local):
        a, b = run.center(w, local), run.center(v, local)
        d = b-a
        den = run.norm(d)
        if not local:
            run.record("E", line.name, "N(中心間の方向)", den).reason = "G で二中心が相異なる"
        return a + d*(den + run.radius_squared(w, local)-run.radius_squared(v, local))/(2*den)

    return formula(False), formula(True)


def chord_endpoint(run, node, evidence):
    line, circle, known = node.args

    def formula(local):
        p = run.point(known, local)
        d = run.direction(line, local)
        den = run.norm(d)
        if not local:
            run.record("E", node.name, f"N(dir({line}))", den).reason = "定義済みの直線の方向は非零"
        return p + 2*d*run.dot(run.center(circle, local)-p, d)/den

    return formula(False), formula(True)


def mirror_common_point(run, node, evidence):
    """Reflect in the line of centers (tria math, Theorem 2.18)."""
    w, v, known = node.args

    def formula(local):
        a = run.center(w, local)
        d = run.center(v, local)-a
        den = run.bar(d)
        if not local:
            run.record("E", node.name, "共役(中心間の方向)", den).reason = "G で二中心が相異なる"
        return a + d*run.bar(run.point(known, local)-a)/den

    return formula(False), formula(True)


# Add a proven specialization before the general rule for its operation.
METHODS = {
    "center": (
        Method("given", given_center, use_point),
        Method("diameter", diameter, midpoint),
        Method("unit", unit_circle, origin),
        Method("general_center", three_points, general_center),
    ),
    "meet": (
        Method("shared", shared_point, use_point),
        Method("general_meet", two_lines, general_meet),
    ),
    # For a line these rules compute a base point. Direction is independent.
    "tangent": (Method("tangent_point", contact, use_point),),
    "radical_axis": (Method("power_difference", equal_powers, axis_base),),
    "second_intersection": (
        Method("known_chord", known_chord, use_point),
        Method("chord_midpoint", line_circle, chord_endpoint),
        Method("center_reflection", two_circles, mirror_common_point),
    ),
}


def select(operation, target):
    """Called after the original domain check, even for a division-free rule."""
    for method in METHODS[operation]:
        evidence = method.match(target)
        if evidence is not None:
            return method, evidence
    raise ValueError(f"no applicable method for {operation} of {target}")
