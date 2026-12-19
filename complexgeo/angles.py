"""Formal rotations modulo a turn. Only integer multiples are single-valued."""
from dataclasses import dataclass
from operator import index

import sympy as sp


def integer(value):
    if isinstance(value, bool):
        raise TypeError("an integer is required")
    return index(value)


@dataclass(frozen=True)
class Angle:
    owner: object
    terms: tuple
    degrees: int = 0
    # Terms may cancel while their defining triangles must still exist.
    triangles: tuple = ()

    @property
    def name(self):
        parts = [n if k == 1 else f"-{n}" if k == -1 else f"{k}*{n}" for n, k in self.terms]
        if self.degrees:
            parts.append(f"{self.degrees if self.degrees <= 180 else self.degrees-360}°")
        return " + ".join(parts).replace(" + -", " - ") or "0°"

    def __add__(self, other):
        if not isinstance(other, Angle) or self.owner is not other.owner:
            raise TypeError("use angles of the same problem")
        terms = dict(self.terms)
        for n, k in other.terms:
            terms[n] = terms.get(n, 0) + k
        return Angle(self.owner, tuple(sorted((n, k) for n, k in terms.items() if k)),
                     (self.degrees + other.degrees) % 360,
                     tuple(dict.fromkeys(self.triangles + other.triangles)))

    def __sub__(self, other):
        return self + (-other)

    def __neg__(self):
        return self * -1

    def __mul__(self, k):
        k = integer(k)
        return Angle(self.owner, tuple((n, k*v) for n, v in self.terms if k),
                     (k*self.degrees) % 360, self.triangles)

    __rmul__ = __mul__


def quarter_turn(degrees):
    if degrees % 90:
        raise ValueError("the standard engine supports multiples of 90 degrees")
    return sp.I ** ((degrees % 360)//90)


def _turn(ev, atom, line):
    """Return (end, start) for arg(end/start), without forming a quotient."""
    from .expression_syntax import Expr

    if atom.op == "arg":
        expr, = atom.args
        value = ev.evaluate(expr, line)
        z = ev.require_nonzero(value, expr, line, code="nonzero_argument")
        # arg(conj(w)) = -arg(w). Keep the nonzero guard on the original
        # expression, even if the opposite terms will cancel immediately.
        if expr.op == "conj":
            return sp.S.One, ev.run.reduce(ev.run.bar(z))
        return z, sp.S.One

    a, b, c = atom.args

    def ray(p):
        expr = Expr("-", (p, b))
        value = ev.evaluate(expr, line)
        return ev.require_nonzero(value, expr, line, code="distinct",
                                  names=(b.args[0], p.args[0]))

    start, end = ray(a), ray(c)
    return end, start


def _products(terms):
    """Move negative powers across the comparison. Never divide a turn by k."""
    from collections import Counter
    from math import comb
    from .expressions import _bounded
    from .unit import Unverified

    powers = Counter()
    for k, (end, start) in terms:
        powers[end] += k
        powers[start] -= k
    products = [sp.S.One, sp.S.One]
    expansion = 1
    for z, k in powers.items():
        if not k or z == 1:
            continue
        _bounded(z, abs(k))
        # The two products meet in a cross product. A separate limit on
        # each power would still allow millions of mixed monomials.
        if abs(k) > 1 or len(powers) > 8:
            for base in z.atoms(sp.Add):
                expansion *= comb(len(base.args) + abs(k) - 1, abs(k))
                if expansion > 20000:
                    raise Unverified("角の積の展開が計算上限を超える")
        products[k < 0] *= z**abs(k)
        _bounded(products[k < 0])
    if any(x.count_ops() > 12000 for x in products):
        raise Unverified("角の積が計算上限を超える")
    return products


def _order_sign(ev, terms):
    """For two simple turns, strict circle orders fix the signs of their sines."""
    from .unit import follows

    if len(terms) != 2 or not ev.run.out.orders:
        return None
    sign = -1
    for k, atom in terms:
        if abs(k) != 1:
            return None
        if atom.op == "arg":
            ratio, = atom.args
            if ratio.op != "/" or any(x.op != "-" for x in ratio.args):
                return None
            (c, b), (a, vertex) = (x.args for x in ratio.args)
            if b.op != "name" or b != vertex:
                return None
            triple = a, b, c
        else:
            triple = atom.args
        if any(p.op != "name" or p.args[0] not in ev.points for p in triple):
            return None
        names = tuple(ev.points[p.args[0]].name for p in triple)
        if len(set(names)) != 3:
            return None
        for row in ev.run.out.orders:
            if row.source != "具体値" and set(names) <= set(row.points):
                # A,B,C counterclockwise means BA -> BC has negative sine.
                sign *= -k if follows(row.points, names) else k
                break
        else:
            return None
    # For real uv with nonzero imaginary parts, sign(uv) is opposite
    # to sign(Im(u) Im(v)). Inversion reverses the imaginary part.
    return sign


def _phase_sign(ev, left, right):
    """Sign of a real, nonzero left*conj(right) on the checked domain."""
    r = ev.run
    # A multiplier is only a candidate. Verify by multiplication
    # on the original domain, including when a radical branch is present.
    if left == right:
        return 1, "両辺の積が一致し、共役との積が正"
    if not r.exact and left.count_ops() + right.count_ops() <= 120:
        q = sp.cancel(left/right)
        if q.is_Rational and q and r.reduce(left - q*right) == 0:
            return (1 if q > 0 else -1), f"二つの積の比は {q}"
        for norm in ev.norms:
            offset = sp.cancel(q - norm)
            if (offset.is_Rational and offset >= 0
                    and r.reduce(left - (norm + offset)*right) == 0):
                return 1, "比は絶対値の二乗と非負定数の和で、零は定義条件から除外"
    product = r.reduce(left * r.bar(right))
    sign = ev.sign(product)
    if sign is not None:
        return sign, f"実数の積の値は {product}"
    # A squared norm is nonnegative. Here zero has already been excluded
    # by the *individual* guards, even when a norm vanishes elsewhere.
    for norm in ev.norms:
        for sign in (1, -1):
            delta = r.reduce(sign*product - norm)
            if not delta.free_symbols and delta.is_nonnegative:
                return sign, "絶対値の二乗と非負定数の和に帰着し、零は定義条件から除外"
    # Match explicit conjugate pairs, including powers of real quantities.
    if product.count_ops() <= 180:
        small = product.count_ops() <= 40 and all(
            p.exp.is_Integer and abs(p.exp) <= 12 for p in product.atoms(sp.Pow))
        factored = sp.factor(product) if small else sp.factor_terms(product)
        factors = factored.as_powers_dict()
        sign = 1
        for z, k in list(factors.items()):
            if z not in factors:
                continue
            del factors[z]
            if not k.is_Integer:
                return None, ""
            if z.is_number and z.is_positive:
                continue
            if z == -1:
                sign *= (-1)**int(k)
                continue
            bar = r.bar(z)
            if bar == z and k % 2 == 0:
                continue
            if factors.pop(bar, None) != k:
                return None, ""
        return sign, "共役な因子を組にして絶対値の二乗の積に帰着"
    return None, ""


def prove_angles(ev, relation, lhs, rhs, line):
    """Compare unit phases without choosing principal arguments or square roots."""
    from .unit import Unverified

    r = ev.run
    if relation == "ordinary":
        # |principal turn| lies in [0, pi]. Try both possible orientations.
        candidates = ([(1, lhs), (-1, rhs)], [(1, lhs), (1, rhs)])
    else:
        terms = []
        for side, sign in ((lhs, 1), (rhs, -1)):
            for term in side.args:
                k, atom = term.args
                terms.append((sign*k, atom))
        candidates = (terms,)

    # Evaluate before combining coefficients, even for 0*arg(z). The
    # ordinary angle's second comparison reuses the same checked rays.
    turns = [_turn(ev, atom, line) for _, atom in candidates[0]]
    if relation == "ordinary":
        r.out.checks.append("通常角は二つの回転が同じ向きか、一方を逆にすると一致すれば等しい")
    r.out.checks.append("比較する偏角の差を積の商 L/R の偏角にまとめ、L と R の共役の積を調べる")
    unknown = False
    for i, terms in enumerate(candidates):
        pairs = ((k, turn) for (k, _), turn in zip(terms, turns))
        left, right = map(r.reduce, _products(pairs))
        if left == 0 or right == 0:
            raise Unverified("角の定義に必要な積が零。各項を同時に定義できない")
        label = "Im(L*conj(R))"
        if relation == "ordinary":
            label += "（逆向き）" if i else "（同じ向き）"
        # Both sides are nonzero by the original conditions. No extra
        # denominator is needed for testing the reality of L/R.
        real = r.residual(label, r.cross(right, left))
        if not real:
            if relation == "ordinary" and not i:
                # This is an alternative, not a required identity.
                r.out.equations.pop()
                r.out.residuals.pop()
            continue
        if relation == "mod180":
            r.out.checks.append("二つの積の比は実数。180度を法として一致")
        else:
            sign = _order_sign(ev, terms)
            if sign is None:
                sign, why = _phase_sign(ev, left, right)
            else:
                why = "円周順から二つの回転の正弦の符号を確認"
            if sign is None:
                unknown = True
                continue
            if sign <= 0:
                r.out.checks.append(why + "。正の実数ではない")
                continue
            r.out.checks.append(why + "。" + label + " = 0 かつ Re(L*conj(R)) > 0")
        ev.proof["reduced"] = "0"
        return True
    if unknown:
        raise Unverified("偏角の比較で実数性は確認したが、正の実数とは確認できない")
    return False
