"""Positive side ratios for triangles outside the unit-circle lift (MATH_17)."""
import sympy as sp

from .engine import Undefined
from .unit import BISECTORS, CENTERS


def distinct_centers(p, q):
    """Sufficient for two already constructed centers of a general triangle.

    The area guard makes barycentric coordinates unique. The sums of our
    weights are positive, so normalization preserves the negative vertex.
    """
    if p.op not in CENTERS or q.op not in CENTERS or set(p.args) != set(q.args):
        return False
    return p.op != q.op or (p.op == "excenter" and p.args[0] is not q.args[0])


class Triangle:
    """One scale and at most two new roots per unordered triple in a run.

    The first request fixes AB as scale. For a bisector at A only the
    weights opposite B and C are needed, so the first one costs one root.
    All later requests use vertex identities, not positions in that order.
    """

    def __init__(self, run, node):
        self.run = run
        a, b, c = self.vertices = node.args
        self.z = {p: run.point(p) for p in self.vertices}
        ab = self.z[b] - self.z[a]
        ac = self.z[c] - self.z[a]
        label = f"三点 {a}, {b}, {c} の非共線条件 K({b}−{a},{c}−{a})"
        try:
            run.guard(node, label, run.cross(ab, ac))
        except Undefined as exc:
            raise Undefined(f"{node}　{a}, {b}, {c} が共線または重複し、三角形が定まらない") from exc
        self.scale = run.reduce(run.norm(ab))
        self._positive(node, f"{a}{b} の長さの二乗", self.scale, "非共線な三点は相異なる")
        self.weights = {c: sp.S.One}

    def _positive(self, node, label, value, reason):
        # A consequence of the area guard, never a new assumption.
        item = self.run.record("G", node.name, label, value)
        if value == 0:
            item.reason = "零"
            raise Undefined(f"{node}　{label} が零")
        item.certificate = item.reason = f"{reason}ため正"
        self.run.positives.add(value)

    def weight(self, p):
        if p not in self.weights:
            q, r = (v for v in self.vertices if v is not p)
            ratio = self.run.norm(self.z[q] - self.z[r]) / self.scale
            # The area guard ensures all three side lengths are positive.
            self.weights[p] = self.run.sqrt(ratio)
        return self.weights[p]

    def construct(self, node):
        a, b, c = node.args
        x, y, z = map(self.z.get, node.args)
        if node.op in BISECTORS:
            # A positive multiple of the sum of two unit directions.
            h = self.weight(b)*(y-x) + self.weight(c)*(z-x)
            if node.op == "external_bisector":
                h *= sp.I
            self.run.out.checks.append(
                f"{node}　頂点 {a} の{'外' if node.op == 'external_bisector' else '内'}角二等分線。"
                "非共線なので二辺の単位方向の和は非零")
            return x, h
        u, v, w = map(self.weight, node.args)
        if node.op == "excenter":
            u = -u
        denominator = u + v + w
        self._positive(node, f"{node} の分母 ({denominator})", denominator,
                       "三辺が正で厳密な三角不等式が成立する")
        return (u*x + v*y + w*z) / denominator
