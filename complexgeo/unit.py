"""A single lift of the unit circle per proof. See docs/MATH_10.md."""
from dataclasses import dataclass
from itertools import combinations

import sympy as sp


class Unverified(Exception):
    """A prerequisite of this calculation could not be established."""


@dataclass(frozen=True)
class OrderScope:
    source: str
    points: tuple
    additional_distinct: tuple = ()
    unchecked: str = ""
    circle: str = "単位円"
    direction: str = "反時計回り"

    def __str__(self):
        text = f"{self.source} {self.circle}上の {', '.join(self.points)} は{self.direction}にこの順"
        if self.source == "具体値":
            return text + "（同じ座標は同順位）"
        text += "で相異なる"
        if self.source == "追加仮定":
            text += "と仮定した。追加の相異条件 " + (
                ", ".join(f"{a}≠{b}" for a, b in self.additional_distinct) or "なし")
            text += "。" + self.unchecked
        return text


def follows(sequence, order):
    """Test the common subsequence modulo cyclic shift."""
    rank = {p: i for i, p in enumerate(sequence)}
    indices = [rank[p] for p in order if p in rank]
    return len(indices) < 3 or sum(
        i > j for i, j in zip(indices, indices[1:] + indices[:1])) == 1


def boundary_order(orders, points):
    """True/False if a strict circle order fixes this unoriented boundary."""
    names = tuple(p.name for p in points)
    if len(set(names)) != len(names):
        return None
    for row in orders:
        # A sorted list of exact values may contain ties. Only declared
        # orders and explicitly reported additional orders are strict.
        if row.source != "具体値" and set(names) <= set(row.points):
            return follows(row.points, names) or follows(row.points, names[::-1])
    return None


def extension(orders):
    """Find one compatible cyclic order. Bound the work on overlapping inputs."""
    if not orders:
        return ()
    orders = sorted(orders, key=len, reverse=True)
    rest = tuple(dict.fromkeys(p for row in orders for p in row if p not in orders[0]))
    stack = [(orders[0], 0)]
    budget = 10000
    while stack:
        seq, i = stack.pop()
        if not all(follows(seq, row) for row in orders):
            continue
        if i == len(rest):
            return seq
        budget -= len(seq)
        if budget < 0:
            raise Unverified("円周順の探索上限。両立する配置の存在を未確認")
        for j in range(1, len(seq)+1):
            stack.append((seq[:j]+(rest[i],)+seq[j:], i+1))
    raise ValueError("指定された反時計回りの円周順が矛盾している")


def polar(z):
    """Exact argument key in [0, 2π) on the unit circle."""
    x, y = z.as_real_imag()
    return (0, -x) if y >= 0 else (1, x)


def root(z):
    x, y = z.as_real_imag()
    if not y:
        return sp.S.One if x == 1 else sp.I
    return sp.sign(y)*sp.sqrt((1+x)/2) + sp.I*sp.sqrt((1-x)/2)


BISECTORS = ("internal_bisector", "external_bisector")
CENTERS = ("incenter", "excenter")


class Lift:
    def __init__(self, problem, run, required=None):
        self.orders = problem._orders
        self.required = required
        self.extension = ()
        self.angles = {}
        self.run = run
        self.arcs = {}
        self.roots = {}
        self.triples = {}
        self.domains = {}
        for node in run.nodes:
            if node in problem.options:
                continue  # General triangles use positive length ratios.
            if node.op in BISECTORS + CENTERS + ("arc_midpoint",):
                key = frozenset(node.args)
                # Even an unused triangle must have three distinct vertices.
                # Choosing signs, however, is unnecessary for its domain.
                self.domains.setdefault(key, node.args)
                if required is None or node in required:
                    self.triples.setdefault(key, node.args)
            if node.op == "rotate":
                for triple in node.args[2].triangles:
                    self.domains.setdefault(frozenset(triple), triple)
                for label, _ in node.args[2].terms:
                    if label in problem._triangle_angles:
                        self.angles[label] = problem._triangle_angles[label]
                        triple = self.angles[label][1]
                        self.triples.setdefault(frozenset(triple), triple)
        self.domains.update(self.triples)
        vertices = set().union(*self.triples)
        self.used = tuple(p for p in run.nodes if p in vertices)

    def prepare(self):
        r = self.run
        if not self.orders and not self.domains:
            return
        def names(row):
            return tuple(p.name for p in row)

        for row in self.orders:
            r.out.orders.append(OrderScope("H", names(row)))
        if r.exact:
            key = lambda p: polar(r.values[p.name])
            for row in self.orders:
                if len(set(map(key, row))) != len(row) or not follows(sorted(row, key=key), row):
                    raise ValueError("具体値が指定された円周順または相異条件に反する")
            seq = sorted(self.used, key=key)
            if seq:
                r.out.orders.append(OrderScope("具体値", names(seq)))
                r.out.notes.append("具体値では元の仮定と実際の配置を検査。記号計算で補った順序は適用しない")
            self.rank = {p: key(p) for p in seq}
            self.roots = {p: root(r.values[p.name]) for p in seq}
        else:
            full = self.extension = extension(self.orders)
            seq = tuple(p for p in full if p in self.used) + tuple(
                p for p in self.used if p not in full)
            # Several orders may already determine every required comparison
            # relative to one cut, without ordering unrelated vertices.
            cut = next((p for p in seq if all(
                any(triple.union((p,)) <= set(row) for row in self.orders)
                for triple in self.triples)), None)
            if cut is not None:
                i = seq.index(cut)
                seq = seq[i:] + seq[:i]
            elif seq:
                known = {frozenset(pair) for row in [*self.orders, *self.domains.values(),
                         *(args for _, args in r.assumptions)] for pair in combinations(row, 2)}
                extra = tuple(names(pair) for pair in combinations(seq, 2)
                              if frozenset(pair) not in known)
                unchecked = "他の円周順は未検証。"
                if extra:
                    unchecked += "追加の相異条件を満たさない配置も未検証。"
                scope = OrderScope("追加仮定", names(seq), extra, unchecked)
                r.out.orders.append(scope)
                r.out.pending.append(str(scope))
                r.out.condition_refs[str(scope)] = ("cyclic_order", scope.points, None)
            self.rank = {p: i for i, p in enumerate(seq)}
            self.roots = {p: r.basis.unit_parameter(p.name, "s_") for p in seq}
        r.out.roots.update({p.name: s for p, s in self.roots.items()})
        if seq:
            cut = "偏角 0" if r.exact else str(seq[0])
            r.out.notes.append(f"{cut} から反時計回りに一周した偏角の半分で根を共有")

    def guard_triangles(self):
        r = self.run
        for triple in self.domains.values():
            for a, b in combinations(triple, 2):
                r.require("G", "単位円上の三角形", f"{b}−{a}", r.point(b)-r.point(a))
                item = r.out.conditions[-1]
                item.code, item.args = "distinct", (a.name, b.name)

    def arc(self, a, b, c):
        key = (a, frozenset((b, c)))
        if key not in self.arcs:
            i, j, k = map(self.rank.get, (a, b, c))
            between = min(j, k) < i < max(j, k)
            value = sp.expand((-1 if between else 1)*self.roots[b]*self.roots[c])
            if not self.run.exact:
                # This sign is certified by the current (possibly conditional)
                # order. The opposite arc could contain a, so never add both.
                self.run.out.arc_differences.add(value - self.roots[a]**2)
                # A point on the same open b-c arc as a cannot be this
                # midpoint. A compatible extension alone is not an order.
                for scope in self.run.out.orders:
                    row = scope.points
                    if not {a.name, b.name, c.name} <= set(row):
                        continue
                    start = row.index(b.name)
                    cycle = row[start:] + row[:start]
                    end = cycle.index(c.name)
                    excluded = cycle[1:end] if cycle.index(a.name) < end else cycle[end+1:]
                    for name in excluded:
                        p = self.run.problem._nodes[name]
                        z = self.roots[p]**2 if p in self.roots else self.run.basis.names[p]
                        self.run.out.arc_differences.add(value-z)
            why = "間にあるので −" if between else "間にないので ＋"
            self.run.out.notes.append(
                f"{a} を避ける弧 {b},{c} の中点 = {value}（切れ目から見て {a} が両端の{why}）")
            if self.run.exact and not all(v.is_Rational for v in value.as_real_imag()):
                raise Unverified(f"弧中点 {value} は現行の係数体 Q(i) の範囲外")
            self.arcs[key] = value
        return self.arcs[key]

    def coordinate(self, node):
        a, b, c = node.args
        if node.op == "arc_midpoint":
            return self.arc(c, a, b)
        sign = 1 if node.op == "incenter" else -1
        return self.arc(a, b, c) + sign*(self.arc(b, c, a)+self.arc(c, a, b))

    def multiplier(self, label):
        op, (a, b, c) = self.angles[label]
        ccw = follows(sorted((a, b, c), key=self.rank.get), (a, b, c))
        start = b if op == "directed_angle" or ccw else c
        t = self.run.pretty(self.arc(a, b, c)/self.run.point(start))
        kind = f"有向角 {a}{b}→{a}{c}" if op == "directed_angle" else "内角の大きさだけ反時計回り"
        self.run.out.notes.append(f"{label} は{kind}。乗数は弧中点 / {start} = {t}")
        return t
