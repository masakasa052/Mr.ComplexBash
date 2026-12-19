"""Finite concurrency using exact polynomial rows, without Matrix.det simplification."""
import sympy as sp


def det3(rows):
    (a, b, c), (d, e, f), (g, h, i) = rows
    return a*(e*i-f*h) + b*(f*g-d*i) + c*(d*h-e*g)


def row_determinant(rows, reduce):
    """Adapted from optimization16/rows.py. Return the original determinant
    as an exact product over independent rational function variables.
    """
    # Small, separately cancelled entries. The denominator of each is
    # nonzero by H,G, including any construction factors cancelled earlier.
    parts, unit = [], sp.S.One
    for row in rows:
        # Perpendicular lines often have a common i. Taking it out
        # lets the entire determinant use Q rather than Q(i).
        if all((v/sp.I).has(sp.I) is False for v in row):
            row = [v/sp.I for v in row]
            unit *= sp.I
        parts.append([sp.fraction(reduce(v)) for v in row])
    atoms = [x for row in parts for pair in row for x in pair]
    symbols = sorted(set().union(*(v.free_symbols for v in atoms)), key=sp.default_sort_key)
    if not symbols:
        return det3(rows)
    field = sp.QQ_I if any(v.has(sp.I) for v in atoms) else sp.QQ
    ring, *_ = sp.polys.rings.ring(symbols, field)
    polynomials = []
    factors = []
    for row in parts:
        data = [(ring.from_expr(n), ring.from_expr(d)) for n, d in row]
        scale = data[0][1] * data[1][1] * data[2][1]
        r = [n * scale.exquo(d) for n, d in data]
        factor = ring.one
        if field == sp.QQ:
            factor = r[0].gcd(r[1]).gcd(r[2])
            if not factor:
                return sp.S.Zero
            r = [p.exquo(factor) for p in r]
        # The gcd is multiplied back, never assumed nonzero.
        factors.append((factor, scale))
        polynomials.append(r)
    det = det3(polynomials)
    if not det:
        return sp.S.Zero
    return unit * det.as_expr() * sp.prod(f.as_expr()/s.as_expr() for f, s in factors)
