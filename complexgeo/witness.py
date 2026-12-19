"""Exact samples for simultaneous domain checks. Never decide a goal here."""
from random import Random

import sympy as sp

from .algebra import reduce_fraction
from .unit import follows, polar


def candidates(initial, unit_order, angles):
    """Extend the symbolic order, with Gaussian rational coordinates and roots."""
    rng = Random(1107)
    order = list(unit_order)
    order += [p for p in initial if p.op == "unit" and p not in order]
    size = 4*len(order)+7
    for _ in range(3):
        values = {}
        for p in initial:
            if p.op != "unit":
                values[p.name] = rng.randint(-8, 8)
                if p.op == "plane":
                    values[p.name] += sp.I*rng.randint(-8, 8)
        # 0 < t < 1 gives increasing arguments 4 atan(t) in (0, pi).
        for p, j in zip(order, sorted(rng.sample(range(1, size), len(order)))):
            t = sp.Rational(j, size)
            values[p.name] = reduce_fraction(((1+sp.I*t)/(1-sp.I*t))**2)
        for name in angles:
            k = rng.randint(1, 12)
            values[name] = reduce_fraction((1+sp.I*k)/(1-sp.I*k))
        yield values


def compatible(orders, values):
    """The exact run checks H. Also require any added branch, up to a shift."""
    for order in orders:
        keys = {n: polar(values[n]) for n in order.points}
        if len(set(keys.values())) != len(keys) or not follows(sorted(keys, key=keys.get), order.points):
            return False
    return True


def exact_reduce(expr):
    """Fast path for closed Gaussian rationals in the domain probe."""
    value = sp.sympify(expr)
    if not value.free_symbols:
        x, y = value.as_real_imag()
        if x.is_Rational and y.is_Rational:
            return x + sp.I*y
    return reduce_fraction(value)
