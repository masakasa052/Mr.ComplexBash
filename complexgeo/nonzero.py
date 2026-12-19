"""Sufficient nonzero checks for guards expressed in shared unit-circle roots."""
from itertools import combinations

import sympy as sp
from sympy.polys.polyerrors import BasePolynomialError


def _expansion_size(expr):
    """Upper bound on terms before collecting, capped to limit factorization."""
    if expr.is_Add:
        return min(129, sum(_expansion_size(t) for t in expr.args))
    if expr.is_Mul:
        size = 1
        for t in expr.args:
            size *= _expansion_size(t)
            if size > 128:
                return 129
        return size
    if expr.is_Pow:
        if not 0 <= expr.exp <= 32:
            return 129
        return min(129, _expansion_size(expr.base)**int(expr.exp))
    return 1


def nonzero_reason(expr, roots, distinct):
    """Return a sufficient reason or None, without inferring new assumptions.

    roots maps names to unit symbols s_P, where P has coordinate s_P**2.
    Each frozenset in distinct must already be guaranteed in this proof scope.
    The caller retains earlier guards for divisions simplified by the engine.
    """
    return unit_reason(expr, {}, roots, distinct)


def _known_factor(factor, known):
    if factor.is_number:
        return factor.is_finite and factor.is_zero is False
    base, exponent = factor.as_base_exp()
    return exponent.is_Integer and base in known


def _unit_sum(base, symbols, known):
    """A sum 2U + V + W of unit monomials cannot vanish if V != W."""
    if not base.is_Add or len(base.args) != 3:
        return False
    single = []
    for term in base.args:
        coeff, monomial = term.as_coeff_Mul()
        if abs(coeff) not in (1, 2):
            return False
        for f in sp.Mul.make_args(monomial):
            if f in (1, sp.I):
                continue
            var, power = f.as_base_exp()
            if var not in symbols or not power.is_Integer:
                return False
        if abs(coeff) == 1:
            single.append(term)
    if len(single) != 2:
        return False
    # Distinct variables may have identical powers. Require an actual
    # factorization of V-W into nonzero factors, not a syntactic comparison.
    difference = sp.factor(single[0] - single[1])
    return all(_known_factor(f, known) for f in sp.Mul.make_args(difference))


def unit_reason(expr, units, roots, distinct, arc_differences=()):
    """Use differences of distinct unit points, and sums only for their roots.

    A vertex with a shared root has coordinate s**2. In particular, unlike
    s_A + s_B, a + b may vanish even for two distinct vertices.
    """
    if isinstance(expr, bool) or not isinstance(expr, (sp.Expr, int)):
        return None
    expr = sp.sympify(expr)
    # Check each original divisor even when clearing fractions would hide it.
    divisors = set()
    for i, node in enumerate(sp.preorder_traversal(expr)):
        if i >= 256:
            return None
        if node == sp.sqrt(3):
            continue
        if node.is_Pow and node.exp.is_Integer and abs(node.exp) <= 32:
            if node.exp < 0:
                divisors.add(node.base)
        elif not (node.is_Add or node.is_Mul or node.is_Symbol or
                  node.is_Rational or node == sp.I):
            return None

    symbols = expr.free_symbols
    names = {s: name for name, s in (units | roots).items() if s in symbols}
    if len(symbols) > 6 or symbols.difference(names):
        return None
    known = set(names)
    arc_factors = {factor for d in arc_differences for factor in (d, -d)
                   if d.free_symbols <= symbols}
    known.update(arc_factors)
    for x, y in combinations(names, 2):
        if frozenset((names[x], names[y])) in distinct:
            xr, yr = names[x] in roots, names[y] in roots
            if xr and yr:
                known.update((x+y, -x-y, x-y, y-x))
            else:
                d = (x**2 if xr else x) - (y**2 if yr else y)
                known.update((d, -d))

    strict_sum = False
    try:
        for value in (*divisors, expr):
            parts = value.as_numer_denom()
            if any(_expansion_size(p) > 128 for p in parts):
                return None
            numerator, denominator = map(sp.factor, parts)
            for part in (numerator, denominator):
                for factor in sp.Mul.make_args(part):
                    if _known_factor(factor, known):
                        continue
                    base, exponent = factor.as_base_exp()
                    if not exponent.is_Integer or not _unit_sum(base, symbols, known):
                        return None
                    strict_sum = True
    except (BasePolynomialError, ValueError, TypeError, ArithmeticError, NotImplementedError):
        return None

    if not symbols:
        return "非零定数"
    if not expr.has(sp.Add):
        return f"{expr} ≠ 0（単位複素数の整数乗と非零定数の積）"
    reason = "単位円上の相異なる頂点の差と、その平方根の和・差は非零"
    if arc_factors:
        reason += "。選んだ弧の中点は、避けた頂点やその頂点と同じ開弧上の点と異なる"
    if strict_sum:
        reason += "。単位複素数 V, W の差が非零なので |V+W| < 2"
    return f"{numerator/denominator} ≠ 0（{reason}）"
