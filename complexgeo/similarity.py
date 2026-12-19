"""Ordered complex similarities, including the domain of the zero map."""
from itertools import combinations

import sympy as sp

from .engine import Undefined
from .unit import Unverified


def _distinct_pairs(run):
    """Use only domain guards already recorded, never a future construction.

    The original guard stays in force even if the caller must still prove it
    (e.g. an auxiliary circle). A ratio can be evaluated midway through domains().
    """
    pairs = {}
    for guard in run.out.conditions:
        if guard.origin != "G" or guard.construction not in (
                "line", "circle", "centered", "diameter", "second"):
            continue
        obj = run.problem._nodes[guard.operation]
        points = obj.args
        if guard.construction == "second":
            points = (obj.args[2], obj)
            reason = f"{obj} は既知の共有点と異なる第2交点なので"
        elif guard.construction == "circle":
            reason = f"円 {obj} を定める三点が非共線なので"
        else:
            reason = f"{obj} の作図の成立条件より"
        for p, q in combinations(points, 2):
            pairs.setdefault(frozenset((p, q)), f"{reason} {p} ≠ {q}")
    return pairs


def _edges(points, vectors):
    """Keep the same order for each triangle and its image."""
    a, b, c = points
    u, v = vectors
    return ((a, b, u), (a, c, v), (b, c, v-u))


class Similarity:
    def __init__(self, run, args):
        self.run = run
        self.args = args
        a, b, c, x, y, z = map(run.point, args)
        self.source = (b-a, c-a)
        self.image = (y-x, z-x)
        self.distinct = _distinct_pairs(run)

    def _identity(self, op, *, goal=False):
        """Compare the two ordered edges without choosing a divisor."""
        r = self.run
        a, b, c, x, y, z = self.args
        u, v = self.source
        s, t = self.image
        direct = f"({b}−{a})({z}−{x})−({c}−{a})({y}−{x})"
        opposite = f"共役({b}−{a})({z}−{x})−共役({c}−{a})({y}−{x})"
        if op == "opposite_similar":
            label, value = opposite, r.bar(u)*t-r.bar(v)*s
        else:
            label, value = direct, r.reduce(u*t-v*s)
        # A nonzero formal remainder for one orientation cannot rule out
        # pointwise switching between orientations in a real-root tower.
        if op == "similar" and value != 0:
            other = r.reduce(r.bar(u)*t-r.bar(v)*s)
            if other == 0:
                label, value = opposite, other
            else:
                label, value = f"({direct})({opposite})", value*other
        if goal:
            r.goal_orientation = ("direct" if label == direct else
                                  "opposite" if label == opposite else "product")
        if not r.residual(label, value):
            return False
        r.out.checks.append(f"相似の積の等式　{label} = 0")
        return True

    def _reason(self, value):
        r = self.run
        if value == 0:
            return None
        if r.exact:
            number = r.tower.constant(value) if r.out.real_roots else value
            if number is None or number.is_zero is None:
                raise Unverified("相似判定で具体値の非零性を確認できない")
            return "具体値で確認" if not number.is_zero else None
        return r._nonzero_evidence(value)

    def _known_edge(self, edges):
        """Return the index, reduced value and evidence of any nonzero side."""
        # Prefer a direct geometric reason to factoring other sides.
        for i, (p, q, vector) in enumerate(edges):
            if p is not q and (reason := self.distinct.get(frozenset((p, q)))):
                edge = self.run.reduce(vector)
                if edge != 0:
                    return i, edge, reason
        for i, (_, _, vector) in enumerate(edges):
            edge = self.run.reduce(vector)
            if reason := self._reason(edge):
                return i, edge, reason
        return None

    def _require(self, node, label, value, reason, points):
        """Nonzero is a goal condition (S) or a measure domain (G)."""
        r = self.run
        code = "noncollinear" if len(points) == 3 else "distinct"
        names = tuple(p.name for p in points)
        if node is not None:
            r.guard(node, label, value)
            r.out.conditions[-1].code, r.out.conditions[-1].args = code, names
            if reason:
                r.out.conditions[-1].certificate = reason
            return True
        condition = r.record("S", "strict", label, value)
        condition.code, condition.args, condition.reduced = code, names, value
        if value == 0 or (r.exact and not reason) or (
                not reason and r.out.real_roots and r._branch(value) == "zero"):
            condition.reason = "零"
            r.out.pending.append(f"strict の条件を満たさない。{label} が零")
            r.out.condition_refs[r.out.pending[-1]] = condition
            return False
        condition.reason = reason or "非零性未確認"
        if not reason:
            r.check_radical_product(value)
            r.out.pending.append(f"strict の追加条件　{label} ≠ 0（非零性を確認できない）")
            r.out.condition_refs[r.out.pending[-1]] = condition
        return True

    def _strict(self, node=None):
        # Once D or R vanishes, a noncollinear triple and one nonzero
        # edge of the other triple are equivalent to two nonzero areas.
        # Start with the cheaper area; the other may involve huge fractions.
        r = self.run
        sides = [(self.args[:3], self.source), (self.args[3:], self.image)]
        sides.sort(key=lambda pair: sum(sp.count_ops(z) for z in pair[1]))
        ((a, b, c), (u, v)), ((x, y, z), (s, t)) = sides
        area = r.reduce(r.cross(u, v))
        label = f"{a}, {b}, {c} の非共線条件 K({b}−{a},{c}−{a})"
        if not self._require(node, label, area, self._reason(area), (a, b, c)):
            return False

        edges = _edges((x, y, z), (s, t))
        i, edge, reason = self._known_edge(edges) or (0, r.reduce(s), None)
        if not reason and edge != 0 and r.fingerprint(edge) == r.fingerprint(area):
            reason = "先に検査した面積と分子が定数倍で、元の分母は定義域内で非零"
        p, q, _ = edges[i]
        label = f"{x}, {y}, {z} の非共線に必要な辺 {q}−{p}"
        if not self._require(node, label, edge, reason, (p, q)):
            return False
        r.out.checks.append("相似の積の等式の下で、一方の非共線と他方の一辺の非零は両方の非共線と同値")
        return True

    def _weak(self, op):
        r = self.run
        edges = _edges(self.args[:3], self.source)
        if known := self._known_edge(edges):
            i, _, reason = known
            p, q, _ = edges[i]
            if frozenset((p, q)) in self.distinct:
                r.out.checks.append(f"相似の元の三点は一点に重ならない（{reason}）")
            return True
        u, v = map(r.reduce, self.source)
        s, t = map(r.reduce, self.image)
        if s == t == 0:
            return True
        if u == v == 0 or r.exact:
            # An arbitrary target solves both determinants when u=v=0.
            return r.residual("元の三点が一致する場合の Y−X", s) and r.residual(
                "元の三点が一致する場合の Z−X", t)
        # Try to prove extendibility at zero source by exhibiting a finite
        # multiplier. A formal quotient only suggests a candidate: check
        # its denominator and both identities on the original whole domain.
        for kind in (("direct_similar", "opposite_similar") if op == "similar" else (op,)):
            a, b = (u, v) if kind == "direct_similar" else (r.bar(u), r.bar(v))
            p, q = sp.cancel(s/a if a != 0 else t/b).as_numer_denom()
            if (self._reason(r.reduce(q)) and r.reduce(q*s-p*a) == 0
                    and r.reduce(q*t-p*b) == 0):
                r.out.checks.append("全域で有限の倍率を確認。元の三点が一致すれば像の三点も一致")
                return True
        a, b, c, x, y, z = self.args
        r.out.pending.append(f"追加条件　{a}={b}={c} ならば {x}={y}={z}（一点への退化が未確認）")
        r.out.condition_refs[r.out.pending[-1]] = (
            "collapse_implication", tuple(p.name for p in self.args), None)
        return True

    def prove(self, op):
        kind = op.removeprefix("strict_")
        if not self._identity(kind, goal=True):
            return False
        return self._strict() if kind != op else self._weak(kind)

    def ratio_squared(self, node):
        """Return a unique image/source scale only after validating similarity."""
        r = self.run
        if not self._identity("similar"):
            if r.exact:
                raise Undefined(f"{node}　相似でないため相似比を定義できない")
            raise Unverified(f"{node}　相似の積の等式を確認できず相似比を求められない")
        strict = node.op == "strict_similarity_ratio"
        if strict:
            self._strict(node)
        a, b, c = self.args[:3]
        u, v = map(r.reduce, self.source)
        s, t = self.image
        if u == v == 0:
            raise Undefined(f"{node}　{a}, {b}, {c} が一致し相似比が一意に定まらない")
        r.out.checks.append(f"{node}　相似の積の等式を確認。倍率は像の辺長を元の辺長で割った非負の値")
        source = _edges((a, b, c), (u, v))
        image = _edges(self.args[3:], (s, t))
        known = (0, u, "元の三点が非共線") if strict else self._known_edge(source)
        if not known and (target := self._known_edge(image)):
            # A nonzero image requires the corresponding source edge. This
            # is a new obligation, not evidence that the source is nonzero.
            i = target[0]
            known = (i, source[i][2], None)
        if known:
            i, edge, reason = known
            start, end, _ = source[i]
            self._require(node, f"相似比の基準辺 {end}−{start}", edge, reason, (start, end))
            quotient = sp.factor(r.reduce(image[i][2]/edge))
            # Keep large squared ratios factored instead of expanding
            # both the numerator and its conjugate into a dense polynomial.
            square = r.norm(quotient)
            if r.exact or square.count_ops() < 80:
                return r.pretty(square)
            return sp.factor_terms(square)
        # No source edge is a safe pivot by itself. This sum vanishes
        # precisely when the entire source collapses, including for real roots.
        base = r.guard(node, f"相似比の分母 N({b}−{a})+N({c}−{a})", r.norm(u)+r.norm(v))
        return r.pretty((r.norm(s)+r.norm(t))/base)
