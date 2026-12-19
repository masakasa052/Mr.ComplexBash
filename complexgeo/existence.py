"""Try a finite witness when an existence predicate has no certified pivot.

A formal quotient is used only to *guess* a point. Its reduced expression
must be defined throughout the current scope and independently satisfy every
incidence equation. Nothing here cancels a guard of a construction node.
"""
from itertools import combinations

import sympy as sp

from .nonzero import _expansion_size


def _small(expressions):
    """Bound this optional search before taking products of coordinates."""
    budget = 160
    symbols = set()
    for value in expressions:
        for node in sp.preorder_traversal(value):
            budget -= 1
            if budget < 0:
                return False
            if node.is_Symbol:
                symbols.add(node)
            if node.is_Rational and max(abs(int(node.p)), int(node.q)).bit_length() > 256:
                return False
            if node.is_Pow and node != sp.sqrt(3):
                if not node.exp.is_Integer or abs(node.exp) > 8:
                    return False
        if len(symbols) > 6 or any(_expansion_size(p) > 8 for p in value.as_numer_denom()):
            return False
    return True


def _candidate(run, quotient):
    z = run.reduce(quotient)
    if not _small((z,)):
        return None
    p, q = z.as_numer_denom()
    if not run.unit_reason(q):
        return None
    return p/q


def common_point_exists(run, lines):
    """Find one everywhere finite point satisfying all the line equations."""
    if not _small(z for line in lines for z in line):
        return False
    for (u, d), (v, e) in combinations(lines, 2):
        det = run.reduce(run.cross(d, e))
        if det == 0:
            continue
        z = _candidate(run, u + d*run.cross(v-u, e)/det)
        if z is None or any(run.reduce(run.cross(t, z-a)) != 0 for a, t in lines):
            return False
        run.out.notes.append(f"共点候補 {z} の分母の非零性と三直線への所属を確認")
        return True
    return False


def circle_exists(run, pts):
    """Solve for a potential center, then test every squared distance."""
    if not _small(pts):
        return False
    for a, b, c in combinations(pts, 3):
        u, v = b-a, c-a
        det = run.reduce(2*sp.I*run.cross(u, v))
        if det == 0:
            continue
        num = (run.norm(b)-run.norm(a))*v - (run.norm(c)-run.norm(a))*u
        z = _candidate(run, num/det)
        if z is None:
            return False
        radius2 = run.norm(a-z)
        if any(run.reduce(run.norm(p-z)-radius2) != 0 for p in pts):
            return False
        run.out.notes.append(f"中心候補 {z} の分母の非零性と四点への等距離を確認。"
                             "距離が零なら全点一致なので正半径の円が存在")
        return True
    return False
