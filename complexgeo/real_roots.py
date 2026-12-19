"""A tower of positive real roots, separate from roots of unit points.

Each definition is in earlier variables. The two conjugations (complex
conjugation and exchanging the solutions of a quadratic) are different.
Only the former is applied by Basis.bar. A nonzero remainder is inconclusive.
"""
from functools import lru_cache

import sympy as sp
from sympy.polys.polyerrors import BasePolynomialError

from .unit import Unverified


def _monic_parts(value):
    """Coprime numerator and denominator over Q, each up to a scalar."""
    if value.has(sp.I):
        return None
    try:
        symbols = sorted(value.free_symbols, key=sp.default_sort_key)
        ring, *_ = sp.polys.rings.ring(symbols, sp.QQ)
        n, d = map(ring.from_expr, sp.fraction(value))
        if n and d:
            n, d = n.cancel(d)
            return n.monic(), d.monic()
    except (BasePolynomialError, ArithmeticError, TypeError, ValueError, NotImplementedError):
        # Unsupported coefficients (including fixed-angle extensions).
        pass
    return None


def _degrees(expr, k):
    """Bound numerator and denominator degrees in k, capped at two.

    As in optimization17/sparse.py, bound the uncancelled common fraction.
    Cancellations can only lower its degrees. Unknown forms use the original
    reduction path.
    """
    if expr == k:
        return 1, 0
    if not expr.has(k):
        return 0, 0
    if expr.is_Pow and expr.exp.is_Integer:
        n, d = _degrees(expr.base, k)
        exponent = int(expr.exp)
        if exponent < 0:
            n, d, exponent = d, n, -exponent
        return min(2, exponent*n), min(2, exponent*d)
    if expr.is_Add or expr.is_Mul:
        parts = iter(expr.args)
        n, d = _degrees(next(parts), k)
        for term in parts:
            a, b = _degrees(term, k)
            n = min(2, max(n+b, d+a) if expr.is_Add else n+a)
            d = min(2, d+b)
            if n == d == 2:
                break
        return n, d
    return 2, 2


def _remainder(poly, k, square):
    # Monic division needs no inversions of variable coefficients.
    if not poly.has(k):
        return poly
    return sum(c * square**(j//2) * k**(j % 2)
               for (j,), c in sp.Poly(poly, k, domain="EX").terms())


class RealRoots:
    def __init__(self, basis, definitions, reduce_base):
        self.basis = basis
        self.definitions = definitions
        self.base = reduce_base
        self.cache = {}
        self.constants = {}
        self._by_square = {d: k for k, d in definitions.items()}
        self._parts = lru_cache(256)(_monic_parts)

    def constant(self, expr):
        """Evaluate only closed towers, never substitute a sample configuration."""
        if expr.free_symbols <= self.constants.keys():
            return expr.xreplace(self.constants)
        return None

    def reduce(self, expr):
        expr = sp.sympify(expr)
        if expr in self.cache:
            return self.cache[expr]
        if self.definitions and expr.has(*self.definitions):
            # Reducing a later root can erase the numerator before an earlier
            # root exposes a zero denominator. Inspect the original divisors
            # first. Nonzero remainders do not discharge any geometric guard.
            for power in expr.atoms(sp.Pow):
                divisor = power.base
                if (power.exp.is_Integer and power.exp < 0
                        and divisor not in self.definitions
                        and self.definitions.keys() & divisor.free_symbols
                        and self.reduce(divisor) == 0):
                    raise Unverified("実根の関係式で分母が零になった")
        value = expr
        for k, square in reversed(self.definitions.items()):
            # Recompute on the current expression: later substitutions can
            # introduce powers of earlier roots into either part.
            if not value.has(k) or max(_degrees(value, k)) <= 1:
                continue
            # Never divide by the product of the two conjugate denominators:
            # it can vanish on the opposite branch only.
            p, q = sp.fraction(sp.together(value))
            p, q = _remainder(p, k, square), _remainder(q, k, square)
            if q == 0:
                raise Unverified("実根の関係式で分母が零になった")
            value = p/q
        if value.has(sp.zoo, sp.nan, sp.oo, -sp.oo):
            raise Unverified("平方根を含む式で分母の非零を確認できない")
        value = self.base(value)
        if value.has(sp.zoo, sp.nan, sp.oo, -sp.oo):
            raise Unverified("平方根を含む式で分母の非零を確認できない")
        if value.free_symbols and (constant := self.constant(value)) is not None:
            if constant.is_zero is True:
                value = sp.S.Zero
        self.cache[expr] = value
        return value

    def _candidates(self, square):
        """Reject only impossible matches, preserving the old search order."""
        support = square.free_symbols
        independent = support and not support.intersection(self.definitions)
        for k, other in self.definitions.items():
            if support != other.free_symbols:
                continue
            # Over a rational function field, a constant ratio requires
            # matching parts and a constant product requires reversed parts.
            # This argument does not apply modulo a root relation.
            if independent:
                a, b = self._parts(square), self._parts(other)
                if a and b and a != b and a != b[::-1]:
                    continue
            yield k, other

    def positive_root(self, expr):
        """Called only after proving positivity or explicitly requiring it."""
        square = self.reduce(expr)
        if square.is_nonpositive:
            raise Unverified("正の実根が存在しない")
        if square.is_Rational:
            number = sp.sqrt(square)
            if number.is_Rational:
                return number
        if square in self._by_square:
            return self._by_square[square]
        for k, other in self._candidates(square):
            # Safe because other is positive in the declared domain. In
            # particular a reversed direction or a rational rescaling can
            # share the root. Never replace sqrt(t**2) by an unsigned t.
            ratio = self.reduce(square / other)
            if ratio.is_Rational and ratio > 0 and sp.sqrt(ratio).is_Rational:
                return sp.sqrt(ratio) * k
            if self.reduce(square - other) == 0:
                return k
            product = self.reduce(square * other)
            if product.is_Rational and product > 0 and sp.sqrt(product).is_Rational:
                return sp.sqrt(product) / k
        name = "k" + str(1 + len(self.definitions))
        while name in self.basis.used:
            name += "_"
        self.basis.used.add(name)
        k = sp.Symbol(name)
        self.basis.partners[k] = k
        self.definitions[k] = square
        self._by_square[square] = k
        if (value := self.constant(square)) is not None:
            self.constants[k] = sp.sqrt(value)
        return k
