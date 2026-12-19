"""Describe the identities actually tested, without rerunning the algebra."""
from .model import SIMILARITIES


def _bind(run, name, value):
    definitions = run.out.proof.setdefault("definitions", {})
    while (name in run.problem._nodes or name in run.problem._angles
           or name in getattr(run.problem, "_proof_lets", ()) or name in run.basis.used
           or name in definitions):
        name += "_"
    definitions[name] = str(value)
    return name


def direction_term(run, line, d, suffix):
    """Keep expanded SymPy values out of the geometric identifier namespace.

    In particular, I in a coordinate expression is the imaginary unit, whereas
    I in a construction or a proof equation can denote the user's point.
    """
    if line.op == "line":
        a, b = line.args
        return f"({b} - {a})"
    name = _bind(run, "d_" + suffix, d)
    run.out.proof.setdefault("directions", {})[name] = line.name
    return name


def line_terms(run, line, p, d, suffix="line"):
    """Use the actual base point and direction of a line, including derived lines."""
    if line.op == "line":
        a, b = line.args
        return a.name, f"({b} - {a})"
    if line.op in ("perp", "parallel_through") and not line.args[0].name.startswith("_"):
        base = line.args[0].name
    elif line.op == "tangent":
        base = line.args[1].name
    else:
        base = _bind(run, "P_" + suffix, p)
    return base, _bind(run, "d_" + suffix, d)


def circle_terms(run, circle, center, suffix="circle"):
    origin = run.centers[circle]
    if center == 0:
        o = "0"
    elif origin in run.nodes and not origin.name.startswith("_"):
        o = origin.name
    else:
        o = _bind(run, "O_" + suffix, center)
    rim = circle.rim_point
    if rim.op == "translate" and rim.args[0] is origin:
        # A compass construction uses a synthetic rim point O + B - A.
        radius = f"{rim.args[2]} - {rim.args[1]}"
    else:
        radius = f"{rim} - {o}"
    return o, f"abs2({radius})"


def _det(rows):
    return "det(" + ", ".join("[" + ", ".join(row) + "]" for row in rows) + ")"


def _similarity(args, orientation, count):
    a, b, c, x, y, z = args
    u, v = f"({b} - {a})", f"({c} - {a})"
    s, t = f"({y} - {x})", f"({z} - {x})"
    direct = f"{u}*{t} - {v}*{s}"
    opposite = f"conj({u})*{t} - conj({v})*{s}"
    chosen = {"direct": direct, "opposite": opposite,
              "product": f"({direct})*({opposite})"}[orientation]
    # A collapsed source may require one or two further checks on its image.
    return [chosen, s, t][:count]


def _area(vertices):
    a, b, c, *rest = vertices
    u, v = (f"{c} - {a}", f"{rest[0]} - {b}") if rest else (f"{b} - {a}", f"{c} - {a}")
    return f"im(conj({u})*({v}))^2"


def _formulas(run, goal, count):
    args = goal.args
    op = goal.op.removeprefix("strict_")
    a, b = args[:2]
    if op == "equal":
        return [f"{a} - {b}"]
    if op in ("equal_scalar", "equal_ratio"):
        return [f"({a.name})^2 - ({b.name})^2"]
    if op in ("equal_length", "equal_product"):
        lengths = [f"abs2({q} - {p})" for p, q in zip(args[::2], args[1::2])]
        n = len(lengths)//2
        return ["*".join(lengths[:n]) + " - " + "*".join(lengths[n:])]
    if op == "equal_area":
        n = len(args)//2
        return [f"{_area(args[:n])} - {_area(args[n:])}"]
    if op == "on_line":
        p, d = line_terms(run, b, *run.goal_lines[0])
        return [f"im(conj({d})*({a} - {p}))"]
    if op == "on_circle":
        center = run.out.coordinates[run.centers[b].name].expanded
        o, radius = circle_terms(run, b, center)
        return [f"abs2({a} - {o}) - {radius}"]
    if op == "concurrent":
        lines = [line_terms(run, line, *data, str(i))
                 for i, (line, data) in enumerate(zip(args, run.goal_lines), 1)]
        rows = [[f"conj({d})", f"-{d}", f"{d}*conj({p}) - conj({d})*{p}"] for p, d in lines]
        p, d = lines[0]
        return [_det(rows)] + [f"im(conj({d})*({q} - {p}))" for q, _ in lines[1:count]]
    if op == "cyclic":
        if count == 3:
            return [f"abs2({p}) - abs2({a})" for p in args[1:]]
        return [_det([[f"abs2({p})", p.name, f"conj({p})", "1"] for p in args])]
    if op in SIMILARITIES:
        return _similarity(args, run.goal_orientation, count)
    if op == "rectangle":
        c, d = args[2:]
        return [f"{a} + {c} - {b} - {d}", f"re(conj({b} - {a})*({c} - {b}))"]
    if op == "equilateral":
        c = args[2]
        return [f"abs2({b} - {a}) - abs2({c} - {b})",
                f"abs2({b} - {a}) - abs2({a} - {c})"]
    return []


def record(run, goal, start, verified):
    """Keep each identity paired with its own reduced value, in execution order."""
    proof = run.out.proof
    if goal.op == "expression" or "equation" in proof:
        return
    values = run.out.residuals[start:]
    if not values:
        return
    # The sparse determinant retains row factors. Format small residuals
    # like the baseline without expanding large products for display.
    if goal.op == "concurrent" and values[0] != 0 and values[0].count_ops() <= 100:
        values[0] = run.pretty(values[0])
    formulas = _formulas(run, goal, len(values))
    if len(formulas) != len(values):
        return
    proof.update(equation="\n".join(f"{f} = 0" for f in formulas),
                 reduced="\n".join(map(str, values)), verified=verified)
