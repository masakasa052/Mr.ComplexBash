"""Oriented real intersections and polar duality (MATH_15 §§1, 5–6).

Write two candidate points as h ± g*k, with k a *positive real*
dimensionless parameter. Checking k² before extracting a root separates a
strict choice of side from a double root and from a nonexistent real pair.
Only the actual points, not their midpoint or a tangency test, need k.
"""
import sympy as sp

from .engine import Undefined
from .model import Line
from .goal_proof import circle_terms, line_terms


def _interior_segment(point):
    """Return endpoints for which strict betweenness follows if they differ."""
    if point.op in ("midpoint", "divide"):
        return point.args[:2]
    if point.op == "foot":
        center, line = point.args
        if (center.op == "incenter" and line.op == "line"
                and set(line.args) <= set(center.args)):
            # The perpendicular to a side from the incenter meets the
            # *open* side. This need not hold for an excenter.
            return line.args
    return ()


def _inside_disk(point, circle):
    """Use only incidences guaranteed by the given constructions."""
    if (point.op == "incenter" and circle.op == "circle_through"
            and set(point.args) == set(circle.args)):
        return f"内心 {point} は三角形の内部にあるので外接円 {circle} の内部にある"
    # The circle guards ensure distinct rim points, e.g. for a diameter.
    ends = _interior_segment(point)
    if len(set(ends)) == 2 and set(ends) <= set(circle.rim_points):
        a, b = ends
        why = "内接円の接点" if point.op == "foot" else "内分点"
        return f"{why} {point} は弦 {a}{b} の両端の間にあるので {circle} の内部にある"
    return ""


def intersection_separation(node, point):
    """Both branches lie on the specified objects, under their original guards."""
    first, circle = node.args
    for obj in (circle, first):
        if not isinstance(obj, Line) and (reason := _inside_disk(point, obj)):
            return f"{node} は {obj} の円周上にあり、{reason}"
    if first.op == "line" and circle.op == "circle_through" and point in circle.args:
        p, q = first.args
        a, b = (set(_interior_segment(end)) for end in (p, q))
        if len(a) == len(b) == 2 and a != b and a | b == set(circle.args):
            # The three rim points are noncollinear. A line meeting two
            # different open sides cannot pass through any vertex.
            return (f"{node} は直線 {p}{q} 上にある。{p}, {q} は三角形の異なる二辺の"
                    f"内分点なので、この直線は頂点 {point} を通らない")
    return ""


def _centers(run, node, first, second):
    """Check the divisor before computing any radical-axis coordinates."""
    o, c = run.center(first), run.center(second)
    d = run.reduce(c - o)
    if d == 0:
        diff = run.reduce(run.radius_squared(first) - run.radius_squared(second))
        kind = "同一円" if diff == 0 else "同心円"
        raise Undefined(f"{node}　{first} と {second} は{kind}で、指定の作図は定まらない")
    d = run.guard(node, f"{first} と {second} の中心差", d)
    return o, c, d, run.reduce(run.norm(d))


def _intersection(run, node, first, circle, side=None):
    unique = node.op == "unique_intersection"
    certified = ""
    if isinstance(first, Line):
        p, d = run.line_data(first)  # The line has a checked nonzero direction.
        D = run.reduce(run.norm(d))
        v = run.center(circle) - p
        h = p + d * (run.dot(d, v) / D)
        g = d
        cross = run.reduce(run.cross(d, v))
        if cross == 0:
            certified = "中心を通る直線と正半径の円は相異なる二点で交わる"
        elif first.op == "line":
            certified = run._chord_secant(first, circle)
            if not certified:
                for point in first.args:
                    if reason := _inside_disk(point, circle):
                        certified = reason + "。この点を通る直線は円と相異なる二点で交わる"
                        break
        R = run.radius_squared(circle)
        k2 = R / D - (cross / D)**2
    else:
        o, _, d, D = _centers(run, node, first, circle)
        R, S = run.radius_squared(first), run.radius_squared(circle)
        a = run.reduce((D + R - S) / (2 * D))
        h, g = o + d * a, sp.I * d
        k2 = R / D - a**2
    label = f"{first} と {circle} の交点の判別式（正規化）"
    test = k2
    if not certified and run.sign(k2) is None:
        # k² depends on the scale of the direction vector. The sign of
        # (r²-|h-o|²)/r² is identical and can be known even for a direction
        # multiplied by a free real parameter. Do not change k itself:
        # multiplying the direction by a negative number exchanges sides.
        relative = run.reduce(k2 * D / R)
        if run.sign(relative) is not None:
            test = relative
            label = f"{first} と {circle} の交点の判別式（半径で正規化）"
    if unique:
        if certified:
            raise Undefined(f"{node}　{certified}")
        run.zero_required(node, label, test)
        return h
    run.positive(node, label, test, certified=certified)
    if node.op == "chord_midpoint":
        return h
    branch = 1 if side in ("forward", "left") else -1
    return h + branch * g * run.sqrt(k2)


def _pole(run, node, circle, line):
    o = run.center(circle)
    p, d = run.line_data(line)
    # The pole is the inverse of the center's orthogonal projection.
    foot = p + d * (run.dot(d, o - p) / run.norm(d))
    v = run.guard(node, f"{circle} の中心から {line} への垂線の足と中心の差", foot - o)
    return o + run.radius_squared(circle) / run.bar(v)


def _contact(run, node, circle, point, side=None):
    o, p = run.center(circle), run.point(point)
    R = run.radius_squared(circle)
    if node.op == "unique_contact":
        # R>0 was checked at circle construction, including when P=O.
        run.zero_required(node, f"{point} の {circle} に対する方べき（正規化）",
                          run.norm(p - o) / R - 1)
        return p
    d = run.guard(node, f"{point} と {circle} の中心の差", p - o)
    a = run.reduce(R / run.norm(d))
    if node.op == "polar":
        return o + d * a, sp.I * d
    # The normalized power has the sign of OP²-r².  Since a>0, multiplying
    # by a preserves this sign and yields the squared transverse component.
    power = run.positive(node, f"{point} の {circle} に対する方べき（正規化）", 1 - a)
    branch = 1 if side == "left" else -1
    u = d * (a + branch * sp.I * run.sqrt(run.reduce(a * power)))
    if node.op == "tangent_from":
        return o + u, sp.I * u
    return o + u


def _common_tangent(run, node, first, second, family, side):
    sigma = 1 if family == "external" else -1
    branch = {"left": 1, "right": -1, "unique": 0}[side]
    o, c, d, D = _centers(run, node, first, second)
    R, S = run.radius_squared(first), run.radius_squared(second)
    label = "外共通接線" if sigma == 1 else "内共通接線"
    if not branch:
        # One tangent in this family means a double intersection of the
        # circles. Here sigma*(R+S-D)=2rs>0 selects the family without a
        # square root. Use the original first radius even on reversal.
        a = run.reduce((D + R - S) / (2 * D))
        run.zero_required(node, f"{first} と {second} の交点の判別式（正規化）",
                          R / D - a**2)
        run.positive(node, f"{label}を選ぶ符号条件", sigma * (R + S - D) / D)
        h = o + d * a
        return h, sp.I * (h - o)
    # Reversing the centers replaces n by sigma*n and d by -d. Use the
    # structural order of their coordinates, not the names of the circles:
    # an inline (ABC) can create a fresh node each time it appears.
    swapped = sp.default_sort_key(o) > sp.default_sort_key(c)
    if swapped:
        o, c, d = c, o, -d
        R, S = S, R
        branch *= -sigma
    # Both radii are strictly positive. sqrt(S/R) = s/r also simplifies
    # common scale factors before any new root is introduced.
    ratio2 = run.reduce(S / R)
    ratio = sp.S.One if ratio2 == 1 else run.sqrt(ratio2)
    a = run.reduce((R / D) * (1 - sigma * ratio))
    certified = ""
    if a == 0:
        certified = "中心の異なる等半径の二円の外共通接線は二本"
    k2 = run.positive(node, f"{label}の判別式（正規化）",
                      R / D - a**2, certified=certified)
    u = d * (a + branch * sp.I * run.sqrt(k2))
    if swapped:
        u = sigma * ratio * u
        o = c
    return o + u, sp.I * u


def construct(run, node):
    """Return one point or an oriented line (base, direction)."""
    args = (*node.args, *run.problem.options[node])
    if node.op in ("intersection", "unique_intersection", "chord_midpoint"):
        return _intersection(run, node, *args)
    if node.op == "pole":
        return _pole(run, node, *args)
    if node.op in ("polar", "contact", "unique_contact", "tangent_from"):
        return _contact(run, node, *args)
    if node.op == "common_tangent":
        return _common_tangent(run, node, *args)
    raise ValueError(f"unknown conic construction: {node.op}")


def _line_tangency_proof(run, line, circle, p, d, center, radius2):
    """Label the actual base point and direction used in the discriminant."""
    base, direction = line_terms(run, line, p, d)
    o, radius = circle_terms(run, circle, center)
    offset = base if o == "0" else f"({o} - {base})"
    r2 = "" if radius2 == 1 else "*" + radius
    equation = f"abs2({direction}){r2} - im(conj({direction})*{offset})^2 = 0"
    run.out.proof.update(equation=equation)


def tangent(run, first, circle):
    """Test the unscaled discriminant without introducing any square root."""
    if isinstance(first, Line):
        p, d = run.line_data(first)
        center = run.center(circle)
        radius2 = run.radius_squared(circle)
        delta = run.norm(d) * radius2 - run.cross(d, center - p)**2
        _line_tangency_proof(run, first, circle, p, d, center, radius2)
        ok = run.residual(f"{first} と {circle} の交点の判別式 = 0", delta)
        run.out.proof.update(verified=ok, reduced=str(run.out.residuals[-1]))
        return ok

    center2, center1 = run.center(circle), run.center(first)
    d = run.reduce(center2 - center1)
    a, r2 = circle_terms(run, first, center1, "1")
    b, s2 = circle_terms(run, circle, center2, "2")
    gap = f"abs2({b} - {a})"
    if d == 0:
        run.out.proof.update(equation=f"{gap} != 0", reduced="0", verified=False)
        run.out.pending.append("同心円（同一円を含む）は一点で接しない")
        return False
    D = run.norm(d)
    R, S = run.radius_squared(first), run.radius_squared(circle)
    delta = 4 * D * R - (D + R - S)**2
    run.out.proof["equation"] = f"4*{gap}*{r2} - ({gap} + {r2} - {s2})^2 = 0"
    ok = run.residual(f"{first} と {circle} の交点の判別式 = 0", delta)
    run.out.proof["reduced"] = str(run.out.residuals[-1])
    if ok:
        run.guard("接触判定", f"{first} と {circle} の中心差", d)
    run.out.proof["verified"] = ok
    return ok
