"""Domain checks and proof methods for the additional typed constructions."""
from functools import partial

import sympy as sp

from .algebra import pretty
from .conic16 import construct, intersection_separation, tangent
from .engine import Run, Undefined
from .model import SIMILARITY_RATIOS, Measure, Point, Scalar
from .real_roots import RealRoots
from .triangles import Triangle, distinct_centers
from .unit import BISECTORS, CENTERS, Unverified


class RadicalRun(Run):
    def __init__(self, problem, values, mode="SR"):
        super().__init__(problem, values, mode)
        self.extra = {}
        self.tower = RealRoots(self.basis, self.out.real_roots, self.reduce)
        self.reduce = self.tower.reduce
        self.pretty = partial(pretty, reducer=self.reduce)
        self.positives = set()
        self.triangles = {}
        self.sides = {}
        self.separated = {}

    def _real_form(self, value):
        # Do not assume free plane coordinates, unit multipliers or their
        # square roots are real. The dummy variables never enter the basis.
        if any(self.basis.partners.get(s) != s for s in value.free_symbols):
            return None
        return value.xreplace({
            s: sp.Dummy(real=True, positive=True if s in self.out.real_roots else None)
            for s in value.free_symbols})

    def sign(self, expr):
        value = self.reduce(expr)
        if value == 0:
            return 0
        if value in self.positives:
            return 1
        if -value in self.positives:
            return -1
        constant = self.tower.constant(value)
        if constant is None:
            constant = self._real_form(value)
        if constant is not None:
            if constant.is_positive:
                return 1
            if constant.is_negative:
                return -1
            if constant.is_zero:
                return 0
        return None

    def positive(self, node, label, expr, certified=""):
        value = self.reduce(expr)
        sign = self.sign(value)
        condition = f"{node}　{label} = {value} > 0"
        if sign is None and (real := self._real_form(value)) is not None and real.is_nonpositive:
            raise Undefined(f"{condition} が成立しない（常に零以下）")
        if sign in (-1, 0):
            raise Undefined(f"{condition} が成立しない（{'負' if sign else '零'}）")
        if sign is None and not certified:
            if self.exact:
                raise Unverified(f"{condition} を確認できない")
            message = "追加条件　" + condition
            self.out.pending.append(message)
            code = {"intersection": "positive_discriminant", "chord_midpoint": "positive_discriminant",
                    "contact": "external_point", "tangent_from": "external_point"}.get(node.op, "positive")
            self.out.condition_refs[message] = (code, (node.name,), None)
        else:
            self.out.checks.append(condition + ("　" + certified if certified else ""))
        self.positives.add(value)
        return value

    def zero_required(self, node, label, expr):
        value = self.reduce(expr)
        condition = f"{node}　{label} = {value} = 0"
        if value != 0:
            if self.sign(value) in (-1, 1):
                raise Undefined(f"{condition} が成立しないため接触しない")
            raise Unverified(f"{condition} を確認できず、一意な接点を選べない")
        self.out.checks.append(condition)
        return value

    def guard(self, node, label, expr):
        return self.require("G", str(node), label, expr)

    def _norm_reason(self, value):
        if self.out.real_roots.keys() & value.free_symbols:
            square = self.reduce(self.norm(value))
            if self.sign(square) == 1:
                return "長さの二乗が正"
            if reason := super().unit_reason(square):
                return "長さの二乗が非零。" + reason
            if square.count_ops() < 90:
                other, radical = sp.factor(square).as_independent(
                    *self.out.real_roots, as_Add=False)
                if self.sign(radical) in (-1, 1) and super().unit_reason(other):
                    return "長さの二乗を実根の非零な因子と非零な単位円式に分解"
        return None

    def unit_reason(self, expr):
        return self.separated.get(expr) or super().unit_reason(expr) or self._norm_reason(expr)

    def note_point_difference(self, p, q, z):
        """Certify a difference of named points without choosing a root sign."""
        if z == 0 or z in self.separated:
            return
        for node, point in ((p, q), (q, p)):
            if node.op == "intersection" and (reason := intersection_separation(node, point)):
                gap = self.reduce(z)
                if gap != 0:
                    # Product proofs use the original factors, individual
                    # divisor checks use the reduced expression.
                    self.separated[z] = self.separated[-z] = reason
                    self.separated[gap] = self.separated[-gap] = reason
                return

    def _branch(self, value):
        """Test the active branch when the product with its mate vanishes.

        A² = B²d gives A = ±Bk. The sign of Re(A*bar(B)) distinguishes
        the two without conjugating k. A variable sign requires case splits.
        """
        p = sp.fraction(sp.together(value))[0]
        for k, square in reversed(self.out.real_roots.items()):
            if not p.has(k):
                continue
            polynomial = sp.Poly(p, k, domain="EX")
            if polynomial.degree() != 1:
                break
            a, b = polynomial.nth(0), polynomial.nth(1)
            if self.reduce(a*a - square*b*b) != 0:
                break
            sign = self.sign(self.dot(a, b))
            if sign is None:
                return "unknown"
            return "zero" if sign <= 0 else "nonzero"
        return None

    def require(self, origin, op, raw, expr, *, direction=False, construction=""):
        value = super().require(origin, op, raw, expr, direction=direction,
                                construction=construction)
        if origin == "G" and value in self.separated:
            self.out.conditions[-1].certificate = self.separated[value]
        elif origin == "G" and self.out.real_roots.keys() & value.free_symbols:
            if self.sign(self.norm(value)) == 0:
                self.out.conditions[-1].reason = "零"
                raise Undefined(f"{op} の指定枝で {raw} の長さの二乗が零")
            if reason := self._norm_reason(value):
                self.out.conditions[-1].certificate = reason
            elif (branch := self._branch(value)) == "nonzero":
                self.out.conditions[-1].certificate = "指定枝で係数の内積が正"
            elif branch == "zero":
                self.out.conditions[-1].reason = "零"
                raise Undefined(f"{op} の指定枝で {raw} が零")
            elif branch == "unknown":
                raise Unverified(f"{op} の {raw} の非零性は平方根の符号に関する場合分けが必要")
            elif self.exact:
                raise Unverified(f"{op} の実根を含む分母 {raw} の非零性を確認できない")
        return value

    def sqrt(self, expr):
        value = self.reduce(expr)
        if hasattr(self.problem, "_arithmetic") and value.is_Rational:
            if (value/3).is_positive and sp.sqrt(value/3).is_Rational:
                return sp.sqrt(3)*sp.sqrt(value/3)
        k = self.tower.positive_root(value)
        self.positives.add(k)
        return k

    def construct_extended(self, node):
        if node.op in SIMILARITY_RATIOS:
            from .similarity import Similarity
            self.out.squared_measures[node.name] = Similarity(self, node.args).ratio_squared(node)
            return
        if isinstance(node, Measure):
            a, b, *ends = map(self.point, node.args)
            square = self.norm(a-b)
            if ends:
                c, d = ends
                p, q = node.args[2:]
                divisor = self.guard(node, f"{p}−{q}", c-d)
                square /= self.norm(divisor)
            self.out.squared_measures[node.name] = self.pretty(square)
            return
        if node.op in CENTERS + BISECTORS:
            key = frozenset(node.args)
            if key not in self.triangles:
                self.triangles[key] = Triangle(self, node)
            self.extra[node] = self.triangles[key].construct(node)
        else:
            self.extra[node] = construct(self, node)
        options = self.problem.options[node]
        if options:
            self.out.checks.append(f"{node}　{node.op}({', '.join(map(str, node.args))}) "
                                   + " ".join(options))
        if isinstance(node, Point):
            z = self.point(node)
            if node.op in ("intersection", "contact"):
                # Only opposite selectors in exactly the same oriented
                # construction. The strict discriminant remains in scope,
                # including any explicit pending condition for its sign.
                sides = self.sides.setdefault((node.op, node.args), {})
                for side, other in sides.items():
                    if side != options:
                        gap = self.reduce(z - self.point(other))
                        if gap == 0:
                            raise Unverified(f"{other} と {node} の異なる二解を確認できない")
                        reason = f"{other} と {node} は正の判別式の異なる二解"
                        self.separated[gap] = self.separated[-gap] = reason
                sides[options] = node

    def formula(self, node, local):
        if node in self.extra:
            return self.extra[node]
        return super().formula(node, local)

    def line_data(self, line, local=False):
        if line in self.extra:
            return self.extra[line]
        return super().line_data(line, local)

    def direction(self, line, local=False):
        if line in self.extra:
            return self.extra[line][1]
        direction = super().direction(line, local)
        if not local and line.op == "line":
            p, q = line.args
            if p in self.extra and q in self.extra and distinct_centers(p, q):
                gap = self.reduce(direction)
                self.separated[gap] = self.separated[-gap] = (
                    f"{p} と {q} は同じ非共線な三点に対する重心座標の符号が異なる")
        return direction

    def predicate(self, goal):
        if goal.op in ("tangent_line", "tangent_circles"):
            return tangent(self, *goal.args)
        if goal.op in ("equal_scalar", "equal_ratio"):
            a, b = goal.args
            squares = self.out.squared_measures
            right = sp.Rational(b.value)**2 if isinstance(b, Scalar) else squares[b.name]
            return self.residual(f"{a.name}²−{b.name}²", squares[a.name] - right)
        return super().predicate(goal)

    def collinear(self, u, v):
        # An expression such as sqrt(t²)-t can vanish on an open interval.
        # A density argument for a nonzero rational pivot would be invalid.
        return self.residual("K(p₂−p₁,p₃−p₁)", self.cross(u, v))

    def residual(self, label, expr):
        ok = super().residual(label, expr)
        if not ok and self.out.real_roots and self._branch(self.out.residuals[-1]) == "zero":
            self.out.checks.append(f"{label}　指定枝で二乗の一致と係数の内積の符号を確認")
            self.out.residuals[-1] = sp.S.Zero
            return True
        if not ok and self.exact and self.out.real_roots:
            value = self.tower.constant(self.out.residuals[-1])
            if value is None or value.is_zero is not False:
                raise Unverified("実根を含む判定式が零かを確認できない")
        return ok
