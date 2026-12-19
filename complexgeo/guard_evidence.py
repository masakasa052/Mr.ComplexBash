"""Exact, bounded nonzero certificates on a prior construction domain.

All divisions used to compute coordinates keep their original guards. For a
reduced fraction on that domain only the numerator can still make it zero.
Never use this rule to validate an unguarded input expression or a sign.
"""
from itertools import combinations, permutations

import sympy as sp
from sympy.polys.polyerrors import BasePolynomialError

from .nonzero import _expansion_size
from .polynomial_certificate import _divide, verify
from .unit import Unverified


def _factors(value):
    """Nonconstant factors up to units and multiplicity, or None if too large."""
    if value is None or value == 0:
        return None
    numerator = sp.fraction(value)[0]
    symbols = sorted(numerator.free_symbols, key=sp.default_sort_key)
    if (not symbols or len(symbols) > 6 or numerator.has(sp.Float) or numerator.count_ops() > 640
            or _expansion_size(numerator) > 128):
        return None
    try:
        # Do not trigger multivariate factorization over an extension field.
        # Removing a common i is enough for real determinants.
        if numerator.has(sp.I):
            numerator = sp.expand(numerator/sp.I)
        if numerator.has(sp.I):
            return None
        poly = sp.Poly(numerator, *symbols, domain=sp.QQ)
        if poly.is_zero or poly.total_degree() > 16:
            return None
        return frozenset(f.monic().as_expr() for f, _ in poly.factor_list()[1])
    except (BasePolynomialError, TypeError, ValueError, NotImplementedError, ArithmeticError):
        return None


class GuardEvidence:
    """Record facts in construction order. No goal or later guard as a premise."""

    def __init__(self, unit_reason, units=frozenset(), reals=frozenset()):
        self.unit_reason = unit_reason
        self.units = units
        self.reals = reals
        self.circles = {}
        self.canonical = {}
        self.known = {}
        self.waiting = []
        self.distinct = {}
        self.cache = {}

    def remember(self, condition, obj, line):
        self.waiting.append((condition.reduced, line))
        if condition.construction == "circle":
            self.circles[obj] = (condition.reduced, line)
        if condition.construction in ("line", "centered", "diameter", "circle", "second"):
            points = (obj.args[2], obj) if condition.construction == "second" else obj.args
            for a, b in combinations(points, 2):
                self.distinct.setdefault(frozenset((a, b)), (line, condition.construction))

    def _conjugate(self, factor):
        """Clear only powers of known units from a rational-coefficient factor."""
        if not factor.free_symbols <= self.units | self.reals:
            return None
        symbols = sorted(factor.free_symbols, key=sp.default_sort_key)
        poly = sp.Poly(factor, *symbols, domain=sp.QQ)
        degrees = poly.degree_list()
        terms = {tuple(d-j if s in self.units else j
                       for d, j, s in zip(degrees, indices, symbols)): coeff
                 for indices, coeff in poly.terms()}
        return sp.Poly.from_dict(terms, *symbols, domain=sp.QQ).monic().as_expr()

    def _key(self, factor):
        # f and its actual conjugate vanish together. Never treat a free
        # complex parameter as real, or the opposite root as its conjugate.
        if factor not in self.canonical:
            self.canonical[factor] = factor
            if factor.free_symbols & self.units:
                bar = self._conjugate(factor)
                if bar is not None:
                    self.canonical[bar] = factor
        return self.canonical[factor]

    def _independent(self, factors):
        for factor in sorted(factors, key=sp.default_sort_key):
            if factor not in self.cache:
                self.cache[factor] = self.unit_reason(factor)
            if not self.cache[factor]:
                yield self._key(factor)

    def _no_real_zero(self, factor):
        """A real zero of A*t+B is also a zero of its conjugate.

        Their two rows would be proportional. Test the determinant using
        only unit facts and earlier premises, without dividing by A.
        """
        real = factor.free_symbols & self.reals
        if (len(real) != 1 or not factor.free_symbols <= self.units | real
                or factor.count_ops() > 48):
            return None
        t, = real
        if sp.degree(factor, t) != 1:
            return None
        bar = self._conjugate(factor)
        det = factor.coeff(t) * bar.subs(t, 0) - bar.coeff(t) * factor.subs(t, 0)
        factors = _factors(det)
        if factors is None:
            return None
        required = set(self._independent(factors))
        if required <= self.known.keys():
            return required
        return None

    def inspect(self, value):
        """Return an explanation and, if incomplete, a key for equal zero sets."""
        factors = _factors(value)
        if factors is None:
            return None, None
        missing = set(self._independent(factors))
        if not missing:
            return "分母の成立条件の下で、分子の各因子は単位円上の条件から非零", None
        for prior, line in self.waiting:
            for factor in _factors(prior) or ():
                self.known.setdefault(self._key(factor), line)
        self.waiting.clear()
        unresolved = missing.difference(self.known)
        real_checks = []
        for f in sorted(unresolved, key=sp.default_sort_key):
            required = self._no_real_zero(f)
            if required is not None:
                unresolved.remove(f)
                missing.remove(f)
                missing.update(required)
                real_checks.append(str(f))
        if unresolved:
            return None, frozenset(unresolved)
        lines = sorted({self.known[f] for f in missing})
        refs = "、".join(f"{n}行目" if isinstance(n, int) else f"「{n}」" for n in lines)
        scope = (refs + "の作図条件と" if refs else "") + "単位円上の条件"
        reason = f"{scope}から、分子の各因子が非零"
        if real_checks:
            reason += "。次の一次式とその共役は係数の行列式が非零で、共通の実根を持たない。"
            reason += "、".join(real_checks)
        return reason, None

    def _different_centers(self, factor, circles):
        """If f=0 forced an earlier three-point circle to collapse, f != 0.

        Check a polynomial identity K = u*bar(f) + v*f. K is the numerator
        of the earlier area; it stays in the premises or pending conditions.
        """
        names = factor.free_symbols
        if not names <= self.units or len(names) > 3 or factor.count_ops() > 32:
            return None
        bar = self._conjugate(factor)
        parts = (bar, factor)
        for circle in circles:
            value, line = self.circles.get(circle, (None, None))
            if value is None or not line:
                continue
            target = sp.fraction(value)[0]
            if (not target.free_symbols <= names or target.has(sp.Float) or target.count_ops() > 80
                    or _expansion_size(target) > 48):
                continue
            try:
                poly = sp.Poly(target, *sorted(names, key=sp.default_sort_key), domain=sp.QQ_I)
                if poly.is_zero or poly.total_degree() > 8:
                    continue
                for order in permutations(poly.gens):
                    qs = _divide(parts, target, order)
                    if qs is not None and verify(parts, target, qs):
                        return (f"中心が一致すれば {factor} とその共役が零となり、"
                                f"{line}行目の円 {circle} の非共線条件に反する。"
                                f"面積式の分子 = ({qs[0]})*({bar}) + ({qs[1]})*({factor})")
            except (Unverified, BasePolynomialError, ValueError, TypeError, NotImplementedError):
                continue
        return None

    def explain(self, condition, obj):
        if condition.construction == "line":
            fact = self.distinct.get(frozenset(obj.args))
            if fact:
                line, rule = fact
                # Repeated declarations of the exact same object retain their
                # own provenance, including a separate explicit @aux occurrence.
                if rule == "line":
                    return None
                a, b = obj.args
                return f"{line}行目の作図条件から {a} と {b} は異なる"
        reason, condition.group_key = self.inspect(condition.reduced)
        if condition.code == "distinct_centers" and condition.group_key and len(condition.group_key) == 1:
            return self._different_centers(next(iter(condition.group_key)), obj.args[:2])
        return reason
