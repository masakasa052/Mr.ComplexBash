"""Bounded multivariate division and independent verification over Q(i).

Use a premise and its conjugate, or the real and imaginary rows of a system.
No inverses of polynomials, saturation or assumptions about generic points.
"""
import sympy as sp
from sympy.polys.polyerrors import BasePolynomialError

from .unit import Unverified


MAX_TERMS = 2048
MAX_STEPS = 4096
MAX_BITS = 12000


def _check_size(coefficient):
    # The input may be small while successive leading terms grow exponentially.
    for component in (coefficient.x, coefficient.y):
        if max(int(component.numerator).bit_length(),
               int(component.denominator).bit_length()) > MAX_BITS:
            raise Unverified("多項式の係数の桁数が計算上限を超える")


def _variables(expressions):
    symbols = set().union(*(x.free_symbols for x in expressions))
    if len(symbols) > 24 or sum(x.count_ops() for x in expressions) > 12000:
        raise Unverified("多項式の変数数または式の大きさが計算上限を超える")
    return sorted(symbols, key=sp.default_sort_key) or [sp.Dummy("constant")]


def _divide(parts, target, variables, *, keep_remainder=False):
    ring, *_ = sp.polys.rings.ring(variables, sp.QQ_I)
    divisors = [ring.from_expr(x) for x in parts]
    work = ring.from_expr(target)
    if any(len(p) > MAX_TERMS for p in [work, *divisors]):
        raise Unverified("多項式の項数が計算上限を超える")
    remainder = ring.zero
    quotients = [ring.zero for _ in parts]
    for _ in range(MAX_STEPS):
        if not work:
            for q in quotients:
                for coefficient in q.values():
                    _check_size(coefficient)
            result = tuple(q.as_expr() for q in quotients)
            return (result, remainder.as_expr()) if keep_remainder else result
        if len(work) + len(remainder) > MAX_TERMS:
            break
        leading, coefficient = work.LT
        for i, divisor in enumerate(divisors):
            if not divisor:
                continue
            exponents = tuple(a-b for a, b in zip(leading, divisor.LM))
            if min(exponents) < 0:
                continue
            # Only field elements are inverted here.
            ratio = ring.domain.quo(coefficient, divisor.LC)
            _check_size(ratio)
            term = ring.term_new(exponents, ratio)
            work = work - term*divisor
            quotients[i] = quotients[i] + term
            break
        else:
            if not keep_remainder:
                return None
            _check_size(coefficient)
            term = ring.term_new(leading, coefficient)
            remainder += term
            work -= term
    raise Unverified("多項式除算の計算上限に達した")


def verify(parts, target, coefficients):
    """Require polynomial coefficients before forming any products."""
    if len(parts) != len(coefficients):
        return False
    def exact(x):
        return sp.Integer(x) if type(x) is int else x

    parts, target = tuple(map(exact, parts)), exact(target)
    coefficients = tuple(map(exact, coefficients))
    if any(not isinstance(x, sp.Expr) or x.has(sp.Float)
           for x in (*parts, target, *coefficients)):
        return False
    variables = _variables((*parts, target))
    try:
        def polynomial(expr):
            if expr.free_symbols.difference(variables):
                raise ValueError("unexpected variables")
            return sp.Poly(expr, *variables, domain=sp.QQ_I)
        multipliers = tuple(map(polynomial, coefficients))
        difference = polynomial(target)
        for q, f in zip(multipliers, parts):
            difference -= q * polynomial(f)
        return difference.is_zero
    except (BasePolynomialError, TypeError, ValueError):
        return False


def _echelon(parts, target, variables, *, keep_remainder=False):
    """Resolve equal leading monomials by constant row operations over Q(i).

    Keep the transformation so verify() checks the original generators.
    This does not claim to compute a Groebner basis.
    """
    ring, *_ = sp.polys.rings.ring(variables, sp.QQ_I)
    field = ring.domain
    pivots = {}
    for i, part in enumerate(parts):
        row = ring.from_expr(part)
        weights = [field.zero] * len(parts)
        weights[i] = field.one
        while row:
            if len(row) > MAX_TERMS or len(parts) > 64:
                raise Unverified("連立等式の計算上限を超える")
            monomial, coefficient = row.LT
            if monomial not in pivots:
                pivots[monomial] = row, weights
                break
            pivot, prior = pivots[monomial]
            ratio = field.quo(coefficient, pivot.LC)
            _check_size(ratio)
            row = row - pivot.mul_ground(ratio)
            weights = [x - ratio*y for x, y in zip(weights, prior)]
            for x in weights:
                _check_size(x)
    basis = list(pivots.values())
    if not basis:
        return ((sp.S.Zero,)*len(parts), target) if keep_remainder else None
    quotients = _divide([row.as_expr() for row, _ in basis], target, variables,
                        keep_remainder=keep_remainder)
    if keep_remainder:
        quotients, remainder = quotients
    if quotients is None:
        return None
    result = tuple(sum((q * field.to_sympy(weights[i])
                        for q, (_, weights) in zip(quotients, basis)), sp.S.Zero)
                   for i in range(len(parts)))
    return (result, remainder) if keep_remainder else result


def certified_remainder(parts, target, preferred):
    """Return a representative modulo all premises, never a chosen solution."""
    variables = _variables((*parts, target))
    # Eliminate requested symbols first (e.g. P in P=(A+B)/2). Keep the
    # same ordering for both halves of a fraction so factors can cancel.
    variables.sort(key=lambda symbol: symbol not in preferred)
    try:
        coefficients, value = _echelon(parts, target, variables, keep_remainder=True)
    except (BasePolynomialError, ValueError, TypeError, NotImplementedError) as exc:
        raise Unverified("仮定付きの計算は係数体 Q(i) の範囲に限る") from exc
    # Division may miss zero when premises have overlapping leading terms.
    if value.free_symbols and len(parts) > 2:
        zero = certificate(parts, target)
        if zero is not None:
            return sp.S.Zero, zero
    if not verify(parts, target-value, coefficients):
        raise Unverified("仮定による式の変形を再検算できない")
    return value, coefficients


def _linear_multipliers(parts, target, variables):
    """Bounded search for linear multipliers by adding x_j F_i rows."""
    if (len(parts)*(1+len(variables)) > 48 or
            sum(x.count_ops() for x in (*parts, target)) > 120):
        return None
    rows = [part*factor for factor in (sp.S.One, *variables) for part in parts]
    solution = _echelon(rows, target, variables)
    if solution is None:
        return None
    return tuple(sum(factor*solution[j*len(parts)+i]
                     for j, factor in enumerate((sp.S.One, *variables)))
                 for i in range(len(parts)))


def certificate(parts, target):
    """Return only certified polynomial quotients. Try both generator orders."""
    variables = _variables((*parts, target))
    try:
        quotients = _divide(parts, target, variables)
        if quotients is None and parts != parts[::-1]:
            reverse = _divide(parts[::-1], target, variables)
            if reverse is not None:
                quotients = reverse[::-1]
        if quotients is None and len(parts) > 2:
            quotients = _echelon(parts, target, variables)
            if quotients is None and target != 1:
                quotients = _linear_multipliers(parts, target, variables)
    except (BasePolynomialError, ValueError, TypeError, NotImplementedError) as exc:
        raise Unverified("仮定付きの多項式判定は係数体 Q(i) の範囲に限る") from exc
    if quotients is None:
        return None
    if not verify(parts, target, quotients):
        raise Unverified("多項式の係数と恒等式を再検算できない")
    return quotients
