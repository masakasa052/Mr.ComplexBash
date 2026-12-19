"""Unsigned areas and products of lengths. No side is used as a divisor."""
import sympy as sp

from .unit import Unverified, boundary_order


def _compare(run, label, difference):
    # The text adapter exposes checks; the Python result also keeps the
    # reduced expression, including on unsuccessful identity tests.
    run.out.checks.append(f"判定式（目標）　{label} = 0")
    ok = run.residual(label, difference)
    if ok:
        run.out.checks.append("判定式の左辺を 0 に簡約")
    elif run.exact:
        run.out.checks.append("指定値では判定式の左辺が 0 にならない")
    else:
        run.out.checks.append("判定式の左辺が恒等的に 0 とは確認できない")
    return ok


def equal_product(run, args):
    a, b, c, d, e, f, g, h = map(run.point, args)
    # N(uv) = N(u)N(v). Reduce the complex products first, so that
    # paired roots can disappear before conjugation and expansion.
    left = run.reduce((b-a)*(d-c))
    right = run.reduce((f-e)*(h-g))
    terms = [f"N({q}−{p})" for p, q in zip(args[::2], args[1::2])]
    run.out.checks.append("N(u) = u·共役(u)。距離は非負なので積の二乗を比較")
    label = f"{terms[0]}·{terms[1]} − {terms[2]}·{terms[3]}"
    return _compare(run, label, run.norm(left)-run.norm(right))


def _twice(run, args, points):
    if len(args) == 3:
        p, q, r = args
        a, b, c = points
        return f"K({q}−{p}, {r}−{p})", run.reduce(run.cross(b-a, c-a))
    p, q, r, s = args
    a, b, c, d = points
    return f"K({r}−{p}, {s}−{q})", run.reduce(run.cross(c-a, d-b))


def _sign(run, value):
    if run.out.real_roots:
        return run.sign(value)
    if value == 0:
        return 0
    if value.is_positive:
        return 1
    if value.is_negative:
        return -1
    return None


def _relative_turn(run, turn, area, orientation):
    """Sign relative to the whole polygon, conditional on nonzero area."""
    sign = _sign(run, turn)
    if sign == 0:
        return 0
    if orientation is not None and sign is not None:
        return sign * orientation
    # A formal candidate for a *constant* multiple only. Verify the
    # polynomial identity on the original domain, including zero area.
    if not run.exact and turn.count_ops() + area.count_ops() <= 120:
        scale = sp.cancel(turn/area)
        if scale.is_Rational and run.reduce(turn-scale*area) == 0:
            return _sign(run, scale)
    return None


def _boundary(run, args, points, area):
    """Return a certificate, possibly requiring nonzero area, or None."""
    names = tuple(p.name for p in args)
    label = "四角形 " + " ".join(names)
    if len(set(names)) < 4:
        raise Unverified(f"{label} は頂点が重複し、単純四角形にならない")
    order = boundary_order(run.out.orders, args)
    if order is True:
        return "指定範囲の円周順に沿う", False
    if order is False:
        raise Unverified(f"{label} は円周順から自己交差し、通常の面積を比較できない")
    orientation = _sign(run, area)
    if orientation == 0:
        raise Unverified(f"{label} は符号付き面積が零。退化または自己交差のため単純でない")
    a, b, c, d = points
    if run.reduce(a+c-b-d) == 0:
        return "対角線の中点が一致し、面積が非零なら単純な平行四辺形", orientation is None

    # Four turns T_i satisfy T0+T2 = T1+T3 = twice the signed area.
    # A simple boundary has at least three turns of its orientation.
    # The fourth may be reflex or straight through. Two against two
    # means crossing, and retracing an edge also fails this test.
    turns = []
    for i in range(4):
        x, y, z = (points + points)[i:i+3]
        turn = run.reduce(run.cross(y-x, z-x))
        turns.append(_relative_turn(run, turn, area, orientation))
    if turns.count(1) >= 3:
        return "巡回する三点の向きが少なくとも3か所で全体と一致", orientation is None
    if turns.count(1) + turns.count(None) < 3:
        raise Unverified(f"{label} は自己交差、辺の重なりまたは退化があり、単純でない")
    return None, False


def _simple_pair(run, halves, equal):
    # A simple polygon has nonzero area. This can certify a second
    # boundary only after equality and the first simplicity are in scope.
    seen = set()
    needs_nonzero = []
    for vertices, points, area in halves:
        edges = frozenset(frozenset((p, q)) for p, q in
                          zip(vertices, vertices[1:] + vertices[:1]))
        if edges in seen:
            continue
        seen.add(edges)
        names = tuple(p.name for p in vertices)
        label = "四角形 " + " ".join(names)
        reason, needs_area = _boundary(run, vertices, points, area)
        if reason is None:
            if run.exact:
                raise Unverified(f"{label} の単純性を厳密に判定できない")
            run.out.pending.append(f"追加条件　{label} がこの順で単純（自己交差や辺の重なりがない）")
            run.out.condition_refs[run.out.pending[-1]] = ("simple_polygon", names, None)
        elif needs_area and not run._nonzero_evidence(area):
            needs_nonzero.append((label, reason, names))
        else:
            run.out.checks.append(f"{label}　{reason}。単純性を確認")
    # If the identity failed, each polygon needs its own evidence even
    # to certify an exact counterexample. Otherwise one nonzero area suffices.
    required = int(len(needs_nonzero) == len(seen)) if equal else len(needs_nonzero)
    for label, reason, names in needs_nonzero[:required]:
        if run.exact:
            raise Unverified(f"{label} の面積の非零性を確認できない")
        run.out.pending.append(f"追加条件　{label} の符号付き面積が非零（単純性に必要）")
        run.out.condition_refs[run.out.pending[-1]] = ("nonzero_area", names, None)
        run.out.checks.append(f"{label}　{reason}")
    for label, reason, _ in needs_nonzero[required:]:
        run.out.checks.append(f"{label}　{reason}。他方の単純性と判定式から非零")


def equal_area(run, args):
    n = len(args) // 2
    halves, labels = [], []
    for vertices in (args[:n], args[n:]):
        points = tuple(map(run.point, vertices))
        label, area = _twice(run, vertices, points)
        halves.append((vertices, points, area))
        labels.append(label)
    run.out.checks.append("K(u,v) = Im(共役(u)·v)。符号付き面積の2倍を二乗して比較")
    left, right = (h[2] for h in halves)
    ok = _compare(run, f"{labels[0]}² − {labels[1]}²", (left-right)*(left+right))
    if n == 4:
        _simple_pair(run, halves, ok)
    return ok
