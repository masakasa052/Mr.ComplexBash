"""Opt-in exact 60° rotations, isolated from the default Q(i) Problem.

Based on experiments/rotation09.py.  Only this problem uses Q(i, sqrt(3)).
The positive real square root fixes the direction of the rotation.  Nothing
in the ordinary engine is patched, even temporarily.
"""
from math import prod

import sympy as sp

from .algebra import Basis, conjugate
from .model import Problem


_ROOT = sp.sqrt(3)
_FIELD = sp.QQ.algebraic_field(sp.I, _ROOT)
_I_COEFF = _FIELD.from_sympy(sp.I)
_ROOT_COEFF = _FIELD.from_sympy(_ROOT)
_R, _T = sp.polys.rings.ring([sp.Dummy("t")], _FIELD)


def _polynomial(expr, ring, atoms):
    """Convert in the fixed embedding, avoiding number-field search per term."""
    if expr in atoms:
        return atoms[expr]
    if expr.is_Rational:
        return ring(expr)
    if expr.is_Add:
        return sum(_polynomial(term, ring, atoms) for term in expr.args)
    if expr.is_Mul:
        return prod(_polynomial(term, ring, atoms) for term in expr.args)
    if expr.is_Pow and expr.exp.is_Integer and expr.exp > 0:
        return _polynomial(expr.base, ring, atoms)**int(expr.exp)
    raise ValueError("expected a polynomial over Q(i, sqrt(3))")


def _coprime(n, d):
    """Prove coprimality cheaply before attempting a multivariate GCD.

    Restrict the polynomials to a formal affine line. If the total degree
    of n is preserved, every nonconstant factor of n stays nonconstant,
    since degrees add in products and none can increase. A common factor
    would therefore divide both univariate images nontrivially. Failure
    to establish this sufficient condition falls back to full cancellation.
    """
    if d.is_ground:
        return True
    if n.is_ground:
        return bool(n)
    # For small inputs a direct GCD is usually cheaper.
    if n.ring.ngens < 3 or min(len(n), len(d)) < 2 or len(n)*len(d) < 48:
        return False
    line = [(i*i + 1)*_T + i**3 + 1 for i in range(1, n.ring.ngens + 1)]

    def image(poly):
        return sum(_R(c)*prod(t**k for t, k in zip(line, powers) if k)
                   for powers, c in poly.items())

    p = image(n)
    return p.degree() == max(map(sum, n)) and p.gcd(image(d)).is_ground


class _RotationBasis(Basis):
    def bar(self, expr):
        if expr not in self._bars:
            # Let the usual simultaneous conjugation fix the real root.
            root = sp.Dummy("positive_root")
            lifted = sp.sympify(expr).xreplace({_ROOT: root})
            value = conjugate(lifted, {**self.partners, root: root})
            self._bars[expr] = value.xreplace({root: _ROOT})
        return self._bars[expr]


class _Arithmetic:
    """Cache the reduced expression and its monic numerator in a single run."""
    basis = _RotationBasis

    def __init__(self):
        self.cache = {}

    @staticmethod
    def exact_number(value):
        if isinstance(value, bool) or not isinstance(value, (int, sp.Expr)):
            raise ValueError("an exact number is required")
        value = sp.sympify(value)
        if value.free_symbols or value.has(sp.Float):
            raise ValueError("exact constants are required")
        try:
            return _FIELD.to_sympy(_FIELD.from_sympy(value))
        except sp.polys.polyerrors.CoercionFailed as error:
            raise ValueError("outside Q(i, sqrt(3))") from error

    def _reduced(self, expr):
        if expr in self.cache:
            return self.cache[expr]
        expr = sp.sympify(expr)
        symbols = sorted(expr.free_symbols, key=lambda s: s.name)
        ring, *gens = sp.polys.rings.ring(symbols, _FIELD)
        atoms = dict(zip(symbols, gens))
        atoms[sp.I], atoms[_ROOT] = ring(_I_COEFF), ring(_ROOT_COEFF)
        p, q = sp.fraction(sp.together(expr))
        n, d = _polynomial(p, ring, atoms), ring.one
        # Process denominator factors separately. A later division of n can
        # never introduce a common factor with a previous denominator.
        factors = sp.Mul.make_args(q) if ring.ngens >= 3 and len(n) >= 12 else (q,)
        for factor in factors:
            f = _polynomial(factor, ring, atoms)
            if not f:
                raise ZeroDivisionError("zero denominator at fixed angle")
            if not _coprime(n, f):
                n, f = n.cancel(f)
            d *= f
        # Original guards remain in Run. Normalize the denominator by
        # its leading coefficient, a nonzero algebraic constant.
        value = n.quo_ground(d.LC).as_expr() / d.monic().as_expr()
        key = None if not n else () if n.is_ground else n.monic().as_expr()
        self.cache[expr] = self.cache[value] = (value, key)
        return value, key

    def reduce(self, expr):
        return self._reduced(expr)[0]

    def fingerprint(self, expr):
        return self._reduced(expr)[1]


class RotationProblem(Problem):
    """Allow 60° turns and their compositions with quarter-turns."""
    _arithmetic = _Arithmetic

    @staticmethod
    def _fixed(degrees):
        if degrees % 30:
            raise ValueError("回転角は30度の整数倍のみ対応")
        return sp.expand(((_ROOT + sp.I)/2)**((degrees % 360)//30))
