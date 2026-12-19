"""A problem is an ordered, typed construction graph. No coordinates here."""
from dataclasses import dataclass
from fractions import Fraction
from itertools import combinations
from time import perf_counter

from .angles import Angle, integer, quarter_turn


@dataclass(frozen=True, eq=False)
class Node:
    name: str
    op: str
    args: tuple

    def __repr__(self):
        return self.name


class Point(Node):
    pass


class Line(Node):
    pass


class Circle(Node):
    @property
    def rim_points(self):
        """Points on the circumference by definition, excluding any center."""
        return self.args[1:] if self.op == "circle_centered" else self.args

    @property
    def rim_point(self):
        return self.rim_points[0]


class Goal(Node):
    pass


@dataclass(frozen=True, eq=False)
class ExpressionGoal(Goal):
    """Parsed program bound to point nodes of a single problem."""
    owner: object
    names: tuple
    definitions: tuple
    target: object
    hypothesis: object = None
    premise_lets: frozenset = frozenset()
    further_hypotheses: tuple = ()


class Measure(Node):
    """A nonnegative length or length ratio, represented by its square."""


@dataclass(frozen=True)
class CoordinateFormula:
    """A bound expression. Point dependencies precede it in the node's args.

    Even a constant formula is an argument, so its point is never a free input.
    """
    name: str
    line: int
    expression: object
    names: tuple
    definitions: tuple


@dataclass(frozen=True)
class Scalar:
    """An exact rational argument of an affine construction."""
    value: Fraction

    @property
    def name(self):
        return str(self.value)


SIMILARITIES = ("direct_similar", "opposite_similar", "similar")
SIMILARITY_RATIOS = ("similarity_ratio", "strict_similarity_ratio")


GOAL_TYPES = {
    **{prefix + op: (Point,) * 6 for op in SIMILARITIES for prefix in ("", "strict_")},
    "equal": (Point, Point),
    "collinear": (Point,) * 3,
    "cyclic": (Point,) * 4,
    "concurrent": (Line,) * 3,
    "parallel": (Line, Line),
    "perpendicular": (Line, Line),
    "equal_length": (Point,) * 4,
    "equal_area": (Point,) * 6,
    "equal_product": (Point,) * 8,
    "on_line": (Point, Line),
    "on_circle": (Point, Circle),
    "equilateral": (Point,) * 3,
    "strict_equilateral": (Point,) * 3,
    "rectangle": (Point,) * 4,
    "strict_rectangle": (Point,) * 4,
    "tangent_line": (Line, Circle),
    "tangent_circles": (Circle, Circle),
    "equal_scalar": (Measure, Measure),
    "equal_ratio": (Measure, Scalar),
}

NEW_TYPES = {
    **{op: (Measure,) + (Point,) * 6 for op in SIMILARITY_RATIOS},
    "contact": (Point, Circle, Point),
    "unique_contact": (Point, Circle, Point),
    "polar": (Line, Circle, Point),
    "pole": (Point, Circle, Line),
    "tangent_from": (Line, Circle, Point),
    "common_tangent": (Line, Circle, Circle),
    "distance": (Measure, Point, Point),
    "distance_ratio": (Measure, Point, Point, Point, Point),
}


def describe(op, args):
    return f"{op}({', '.join(a.name for a in args)})"


class Problem:
    """One independent namespace per problem. Only named initial points are free."""

    def __init__(self, *, search_existence=False, lazy_roots=False):
        self.search_existence = search_existence
        self.lazy_roots = lazy_roots
        self._nodes = {}
        self._required_points = ()  # Explicit premises even when the goal omits them.
        self._angles = {}
        self._assumptions = []
        self._centers = {}
        self._orders = []
        self._triangle_angles = {}
        self.options = {}

    def _construction(self, op, args, options, name):
        """Translate a checked command. Branch selectors are not coordinates."""
        if op in ("intersection", "unique_intersection", "chord_midpoint"):
            cls, types = Point, (Line if isinstance(args[0], Line) else Circle, Circle)
        else:
            cls, *types = NEW_TYPES[op]
        node = self._add(cls, op, args, types, name)
        self.options[node] = tuple(options)
        return node

    def _check(self, args, types):
        if len(args) != len(types):
            raise TypeError("wrong number of arguments")
        for obj, kind in zip(args, types):
            if kind is CoordinateFormula and isinstance(obj, CoordinateFormula):
                continue
            if kind is Scalar and isinstance(obj, Scalar):
                continue
            if kind is Angle:
                if not isinstance(obj, Angle) or obj.owner is not self:
                    raise TypeError("use g.angle(...) or g.deg(...) from the same problem")
                continue
            if not isinstance(obj, kind) or self._nodes.get(obj.name) is not obj:
                raise TypeError(f"expected a {kind.__name__} of this problem")

    def _add(self, cls, op, args, types, name):
        self._check(args, types)
        if name is None:
            prefix = {Point: "P", Line: "L", Circle: "C", Measure: "M"}[cls]
            index = len(self._nodes) + 1
            while prefix + str(index) in self._nodes or prefix + str(index) in self._angles:
                index += 1
            name = prefix + str(index)
        self._validate_name(name)
        obj = cls(name, op, args)
        self._nodes[name] = obj
        return obj

    def _validate_name(self, name):
        if (not isinstance(name, str) or not name.isidentifier()
                or name in self._nodes or name in self._angles):
            raise ValueError(f"invalid or duplicate name: {name!r}")

    _fixed = staticmethod(quarter_turn)

    def angle(self, name):
        self._validate_name(name)
        self._angles[name] = Angle(self, ((name, 1),))
        return self._angles[name]

    def deg(self, degrees):
        degrees = integer(degrees) % 360
        self._fixed(degrees)
        return Angle(self, (), degrees)

    def rotate(self, p, center, angle, name=None):
        return self._add(Point, "rotate", (p, center, angle), (Point, Point, Angle), name)

    def plane_point(self, name):
        return self._add(Point, "plane", (), (), name)

    def _coordinate_point(self, points, formula, name):
        return self._add(Point, "coordinate", (*points, formula),
                         (Point,) * len(points) + (CoordinateFormula,), name)

    def unit_point(self, name):
        return self._add(Point, "unit", (), (), name)

    def real_point(self, name):
        return self._add(Point, "real", (), (), name)

    def _initial(self, args):
        self._check(args, (Point,) * len(args))
        if any(p.args for p in args):
            raise ValueError("assumptions are restricted to initial points")

    def distinct(self, *points):
        if len(points) < 2:
            raise ValueError("distinct requires at least two points")
        self._initial(points)
        for pair in combinations(points, 2):
            self._assumptions.append(("distinct", pair))

    def noncollinear(self, a, b, c):
        self._initial((a, b, c))
        self._assumptions.append(("noncollinear", (a, b, c)))

    def _unit_vertices(self, points):
        self._check(points, (Point,) * len(points))
        if any(p.op != "unit" for p in points):
            raise ValueError("単位円上の自由点のみ対応。従属点には独立な平方根を割り当てられない")
        if len(set(points)) != len(points) or len(points) < 3:
            raise ValueError("相異なる頂点が3点以上必要")

    def ccw_order(self, *points):
        """Strict cyclic order on the unit circle, starting anywhere."""
        self._unit_vertices(points)
        self._orders.append(points)

    def arc_midpoint(self, b, c, *, avoid, name=None):
        self._unit_vertices((avoid, b, c))
        return self._add(Point, "arc_midpoint", (b, c, avoid), (Point,) * 3, name)

    def _triangle_node(self, cls, op, a, b, c, name):
        points = (a, b, c)
        self._check(points, (Point,) * 3)
        if len(set(points)) != 3:
            raise ValueError("相異なる頂点が3点必要")
        node = self._add(cls, op, points, (Point,) * 3, name)
        if not all(p.op == "unit" for p in points):
            # Reuse the original coordinates, including prior real roots.
            self.options[node] = ()
        return node

    def incenter(self, a, b, c, name=None):
        return self._triangle_node(Point, "incenter", a, b, c, name)

    def excenter(self, a, b, c, name=None):
        """Excenter opposite the first vertex."""
        return self._triangle_node(Point, "excenter", a, b, c, name)

    def internal_bisector(self, a, b, c, name=None):
        return self._triangle_node(Line, "internal_bisector", a, b, c, name)

    def external_bisector(self, a, b, c, name=None):
        return self._triangle_node(Line, "external_bisector", a, b, c, name)

    def _triangle_angle(self, op, a, b, c):
        self._unit_vertices((a, b, c))
        label = describe(op, (a, b, c))
        self._triangle_angles[label] = (op, (a, b, c))
        return Angle(self, ((label, 1),), triangles=((a, b, c),))

    def directed_angle(self, a, b, c):
        """Directed turn from AB to AC."""
        return self._triangle_angle("directed_angle", a, b, c)

    def interior_angle(self, a, b, c):
        """Positive counterclockwise turn by the size of angle BAC."""
        return self._triangle_angle("interior_angle", a, b, c)

    def on_line(self, p, line):
        return self._goal("on_line", (p, line))

    def line(self, a, b, name=None):
        return self._add(Line, "line", (a, b), (Point, Point), name)

    def perp(self, p, line, name=None):
        return self._add(Line, "perp", (p, line), (Point, Line), name)

    def parallel_through(self, p, line, name=None):
        return self._add(Line, "parallel_through", (p, line), (Point, Line), name)

    def meet(self, line, other, name=None):
        return self._add(Point, "meet", (line, other), (Line, Line), name)

    def midpoint(self, a, b, name=None):
        return self._add(Point, "midpoint", (a, b), (Point, Point), name)

    def point_on_line(self, line, parameter, name=None):
        """Use an independent real coordinate, with no endpoint exclusions."""
        self._check((line, parameter), (Line, Point))
        if parameter.op != "real":
            raise TypeError("use a real_point as the line parameter")
        return self._add(Point, "on_line", (line, parameter), (Line, Point), name)

    def divide(self, a, b, m, n, name=None, *, external=False):
        m, n = integer(m), integer(n)
        if m <= 0 or n <= 0:
            raise ValueError("a positive ratio is required")
        op = "external_divide" if external else "divide"
        return self._add(Point, op, (a, b, Scalar(Fraction(m, n))), (Point, Point, Scalar), name)

    def dilate(self, point, center, factor, name=None):
        if isinstance(factor, bool) or not isinstance(factor, (int, Fraction)):
            raise TypeError("use an integer or Fraction for a dilation")
        if not factor:
            raise ValueError("a nonzero scale is required")
        return self._add(Point, "dilate", (point, center, Scalar(Fraction(factor))),
                         (Point, Point, Scalar), name)

    def translate(self, point, a, b, name=None):
        return self._add(Point, "translate", (point, a, b), (Point,) * 3, name)

    def invert(self, point, circle, name=None):
        return self._add(Point, "invert", (point, circle), (Point, Circle), name)

    def foot(self, p, line, name=None):
        return self._add(Point, "foot", (p, line), (Point, Line), name)

    def reflect(self, p, line, name=None):
        return self._add(Point, "reflect", (p, line), (Point, Line), name)

    def circle_through(self, a, b, c, name=None):
        return self._add(Circle, "circle_through", (a, b, c), (Point,) * 3, name)

    def circle_centered(self, center, p, name=None):
        return self._add(Circle, "circle_centered", (center, p), (Point, Point), name)

    def circle_diameter(self, a, b, name=None):
        return self._add(Circle, "circle_diameter", (a, b), (Point, Point), name)

    def tangent(self, circle, p, name=None):
        return self._add(Line, "tangent", (circle, p), (Circle, Point), name)

    def radical_axis(self, first, second, name=None):
        """Either operand may be a point, whose power at X is |X-P|²."""
        if isinstance(first, Point):
            types = (Point, Circle)
        elif isinstance(second, Point):
            types = (Circle, Point)
        else:
            types = (Circle, Circle)
        return self._add(Line, "radical_axis", (first, second), types, name)

    def second_intersection(self, first, second, p, name=None):
        """The intersection other than p, for a line and circle or two circles."""
        kind = Line if isinstance(first, Line) else Circle
        return self._add(Point, "second_intersection", (first, second, p),
                         (kind, Circle, Point), name)

    def center(self, circle, name=None):
        self._check((circle,), (Circle,))
        if circle.op == "circle_centered" and name in (None, circle.args[0].name):
            self._centers[circle] = circle.args[0]
            return circle.args[0]
        if name is None and circle in self._centers:
            return self._centers[circle]
        if isinstance(name, str) and name in self._nodes:
            previous = self._nodes[name]
            if previous.op == "center" and previous.args == (circle,):
                return previous
        point = self._add(Point, "center", (circle,), (Circle,), name)
        self._centers.setdefault(circle, point)
        return point

    def _goal(self, op, args):
        types = GOAL_TYPES[op]
        if op == "equal_area" and len(args) == 8:
            types = (Point,) * 8
        self._check(args, types)
        return Goal(describe(op, args), op, args)

    def on_circle(self, p, circle):
        return self._goal("on_circle", (p, circle))

    def equal(self, a, b):
        return self._goal("equal", (a, b))

    def collinear(self, a, b, c):
        return self._goal("collinear", (a, b, c))

    def cyclic(self, a, b, c, d):
        return self._goal("cyclic", (a, b, c, d))

    def concurrent(self, l1, l2, l3):
        return self._goal("concurrent", (l1, l2, l3))

    def parallel(self, l1, l2):
        return self._goal("parallel", (l1, l2))

    def perpendicular(self, l1, l2):
        return self._goal("perpendicular", (l1, l2))

    def equal_length(self, a, b, c, d):
        return self._goal("equal_length", (a, b, c, d))

    def equal_area(self, *points):
        """Compare unsigned areas of two triangles or two simple quadrilaterals."""
        return self._goal("equal_area", points)

    def equal_product(self, a, b, c, d, e, f, g, h):
        """Compare AB times CD with EF times GH, allowing zero distances."""
        return self._goal("equal_product", (a, b, c, d, e, f, g, h))

    def direct_similar(self, a, b, c, x, y, z, *, strict=False):
        """Ordered image by w -> t*w + h. Strict excludes both degeneracies."""
        return self._goal("strict_direct_similar" if strict else "direct_similar",
                          (a, b, c, x, y, z))

    def opposite_similar(self, a, b, c, x, y, z, *, strict=False):
        """Ordered image by w -> t*conjugate(w) + h."""
        return self._goal("strict_opposite_similar" if strict else "opposite_similar",
                          (a, b, c, x, y, z))

    def similar(self, a, b, c, x, y, z, *, strict=False):
        """Ordered similarity of either orientation, allowing zero scale unless strict."""
        return self._goal("strict_similar" if strict else "similar", (a, b, c, x, y, z))

    def similarity_ratio(self, a, b, c, x, y, z, name=None, *, strict=False):
        """Nonnegative image/source ratio, after checking ordered similarity."""
        op = "strict_similarity_ratio" if strict else "similarity_ratio"
        return self._construction(op, (a, b, c, x, y, z), (), name)

    def equilateral(self, a, b, c, *, strict=False):
        return self._goal("strict_equilateral" if strict else "equilateral", (a, b, c))

    def rectangle(self, a, b, c, d, *, strict=False):
        return self._goal("strict_rectangle" if strict else "rectangle", (a, b, c, d))

    def prove(self, goal=None, *, values=None, mode="SR", samples=None):
        """Check all domains and optionally a goal. SR is the default.

        SWR also searches for a common domain witness (or tries the supplied
        samples in order). baseline retains the pre-optimization algorithms.
        Explicit values always select a single exact check.
        """
        from .engine import Run
        start = perf_counter()
        if mode not in ("baseline", "SR", "SWR"):
            raise ValueError("mode must be baseline, SR or SWR")
        if samples is not None and (mode != "SWR" or values is not None):
            raise ValueError("samples require symbolic mode SWR")
        if isinstance(goal, ExpressionGoal):
            if goal.owner is not self or goal.op != "expression":
                raise TypeError("expected an expression of this problem")
            self._check(goal.args, (Point,) * len(goal.names))
        elif goal is not None:
            if not isinstance(goal, Goal) or not goal.args:
                raise TypeError("expected a goal")
            # Revalidate even if the goal was built by another Problem.
            if goal.op not in GOAL_TYPES:
                raise TypeError("unsupported goal")
            goal = self._goal(goal.op, goal.args)
        if self.options or (goal and goal.op in ("tangent_line", "tangent_circles")):
            from .radical_run import RadicalRun
            # Generic rational-function witnesses do not certify a real branch.
            run = RadicalRun(self, values, "SR" if mode == "SWR" else mode)
        else:
            run = Run(self, values, mode, samples)
        result = run.check(goal)
        result.elapsed_seconds = perf_counter() - start
        return result
