"""Rational functions over Q(i). Formal symbols are fresh within one run."""
import sympy as sp
from sympy.polys.polyerrors import BasePolynomialError


def _rational_function(expr):
    """Check the expression tree before any coefficient conversion."""
    for term in sp.preorder_traversal(expr):
        if isinstance(term, (sp.Symbol, sp.Rational, sp.Add, sp.Mul)) or term == sp.I:
            continue
        if isinstance(term, sp.Pow) and isinstance(term.exp, sp.Integer):
            continue
        return False
    return True


def conjugate(expr, partners=None):
    """Simultaneous conjugation of rational expressions in a registered basis.

    Example: conjugate(p + I*a, {p: pb, pb: p, a: 1/a}).
    Substitution is simultaneous. Conjugate partners are never rewritten twice.
    """
    if not isinstance(expr, (int, sp.Expr)) or isinstance(expr, bool):
        raise ValueError("expected a SymPy expression or integer")
    expr = sp.sympify(expr)
    partners = {} if partners is None else partners
    if expr.free_symbols.difference(partners):
        raise ValueError("missing conjugate partner")
    if not _rational_function(expr):
        raise ValueError("expected a rational expression over Q(i)")
    return expr.xreplace({**partners, sp.I: -sp.I})


def reduce_fraction(expr):
    """Exact cancellation within previously recorded domains."""
    return sp.cancel(expr)


def sparse_reduce(expr):
    """Cancel rational functions in a sparse ring on their actual support.

    The caller retains the original denominator guards. Only an overall
    factor of i can be extracted before conversion to rational coefficients.
    """
    variables = expr.free_symbols if isinstance(expr, sp.Expr) else ()
    if not variables:
        return reduce_fraction(expr)
    if any(type(v) is not sp.Symbol or v.assumptions0 != {"commutative": True}
           for v in variables) or not _rational_function(expr):
        return reduce_fraction(expr)
    try:
        p, q = sp.fraction(sp.together(expr))
        scalar = sp.S.One
        if p == sp.I or (p.is_Mul and sp.I in p.args):
            p, scalar = p/sp.I, sp.I
        if not (p.has(sp.I) or q.has(sp.I)):
            ring, *_ = sp.polys.rings.ring(sorted(variables, key=sp.default_sort_key), sp.QQ)
            den = ring.from_expr(q)
            if den:
                n, d = ring.from_expr(p).cancel(den)
                return scalar*n.as_expr()/d.as_expr()
    except (BasePolynomialError, ValueError, TypeError, ZeroDivisionError, NotImplementedError):
        # Keep the previous exact path for unsupported polynomial conversions.
        pass
    return reduce_fraction(expr)


def pretty(expr, *, reducer=None):
    reduce = reduce_fraction if reducer is None else reducer
    return sp.factor_terms(reduce(expr))


def exact_number(z):
    """Only Gaussian rationals are accepted as witnesses. No approximate equality."""
    if not isinstance(z, (int, sp.Expr)) or isinstance(z, bool):
        raise ValueError("use integers or exact SymPy expressions")
    z = sp.sympify(z)
    if z.free_symbols or z.has(sp.Float):
        raise ValueError("witness coordinates must be exact constants")
    re, im = z.as_real_imag()
    if not (isinstance(re, sp.Rational) and isinstance(im, sp.Rational)):
        raise ValueError("expected a Gaussian rational")
    return re + sp.I * im


def fingerprint(expr, *, reducer=None):
    """Key for equal nonzero scalar multiples of numerator polynomials.

    Comparing numerators is sound here because both denominators are known
    nonzero on the current domain. No division by a variable is performed.
    """
    reduce = reduce_fraction if reducer is None else reducer
    num = sp.fraction(reduce(expr))[0]
    symbols = sorted(num.free_symbols, key=lambda t: t.name)
    if not symbols:
        return None if num == 0 else ()
    return sp.Poly(num, *symbols, domain=sp.QQ_I).monic().as_expr()


class Basis:
    def __init__(self, points):
        self.names = {}
        self.partners = {}
        self._bars = {}
        self.used = {"I", "E"}
        for point in points:
            name = point.name.lower()
            while name in self.used or name + "_bar" in self.used:
                name += "_"
            self.used.update((name, name + "_bar"))
            z, zb = sp.Symbol(name), sp.Symbol(name + "_bar")
            self.names[point] = z
            if point.op == "unit":
                # Delay the inverse until the point is used and its domain recorded.
                continue
            if point.op == "real":
                self.partners[z] = z
            else:
                self.partners.update({z: zb, zb: z})

    def unit_parameter(self, label, prefix="t_"):
        name = prefix + label
        while name in self.used:
            name += "_"
        self.used.add(name)
        t = sp.Symbol(name)
        self.partners[t] = 1/t
        return t

    def bar(self, expr):
        if expr not in self._bars:
            self._bars[expr] = conjugate(expr, self.partners)
        return self._bars[expr]

    def dot(self, u, v):
        return (self.bar(u)*v + u*self.bar(v))/2

    def cross(self, u, v):
        return (self.bar(u)*v - u*self.bar(v))/(2*sp.I)

    def norm(self, u):
        return u*self.bar(u)
