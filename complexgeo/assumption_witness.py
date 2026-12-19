"""Finite exact witnesses of an assumption. The conclusion never enters this search."""
from itertools import chain

import sympy as sp

from .engine import Run
from .witness import compatible, exact_reduce


def _polygon(n):
    """Rational points in circular order, including antipodal pairs for even n."""
    m = (n + 1) // 2
    half = [sp.Rational(m*m-j*j, m*m+j*j) + sp.I*sp.Rational(2*m*j, m*m+j*j)
            for j in range(m)]
    return half + [-z for z in half[:n//2]]


def _trials(run):
    units = list(run.lift.extension)
    units.extend(p for p in run.initial if p.op == "unit" and p not in units)
    plane = [p.name for p in run.initial if p.op == "plane"]
    real = [p.name for p in run.initial if p.op == "real"]
    circle = _polygon(len(units))
    base = {p.name: z for p, z in zip(units, circle)}
    base.update(dict.fromkeys(real, sp.S.Half))
    base.update(dict.fromkeys(run.parameters, sp.I))
    polygon = _polygon(len(plane))
    if plane and len(circle) >= 2:
        shift = (circle[0]+circle[1])/2 - polygon[0]
        yield base | {p: z+shift for p, z in zip(plane, polygon)}
    trial = base | dict(zip(plane, polygon))
    yield trial
    # Axis points supply exact right angles and antipodes, preserving order.
    if 2 <= len(units) <= 4:
        axes = [sp.S.One, sp.I, -sp.S.One, -sp.I]
        yield trial | {p.name: z for p, z in zip(units, axes)}
    for p in plane:
        yield trial | {p: sp.S.Zero}
    if plane or real or run.parameters:
        for t in (sp.S.Zero, sp.S.One, -sp.S.One):
            yield trial | dict.fromkeys(plane + real, t) | dict.fromkeys(run.parameters, sp.S.One)
    if plane:
        for t in (sp.I, -sp.I):
            yield trial | dict.fromkeys(plane, t)
    # Vary which labelled pair is antipodal without changing circular order.
    for k in range(1, len(circle)):
        yield trial | {p.name: circle[(j+k) % len(circle)] for j, p in enumerate(units)}


def _substitution(run, values):
    mapping = {symbol: values[name] for name, symbol in run.parameters.items()}
    for p in run.initial:
        symbol = run.basis.names[p]
        mapping[symbol] = values[p.name]
        if p.op == "plane":
            mapping[run.basis.partners[symbol]] = sp.conjugate(values[p.name])
    return mapping


def _test(expr, mapping, *, zero):
    if not expr.free_symbols <= mapping.keys():
        return False
    value = exact_reduce(expr.xreplace(mapping))
    return not value.free_symbols and value.is_finite is True and value.is_zero is zero


def _linear_trials(run, difference):
    """Fix the other points, then try one affine equation in z and its bar.

    These are proposals only. The checks below include the original guards.
    """
    base = next(_trials(run))
    numerator = difference.as_numer_denom()[0]
    for p in run.initial:
        if p.op != "plane":
            continue
        z = run.basis.names[p]
        zb = run.basis.partners[z]
        mapping = _substitution(run, base)
        del mapping[z], mapping[zb]
        eq = numerator.xreplace(mapping)
        if not eq.has(z, zb):
            continue
        a, b = eq.coeff(z), eq.coeff(zb)
        c = eq.xreplace({z: sp.S.Zero, zb: sp.S.Zero})
        if any(v.free_symbols for v in (a, b, c)):
            continue
        det = exact_reduce(a*sp.conjugate(a) - b*sp.conjugate(b))
        if det:
            candidate = (b*sp.conjugate(c)-sp.conjugate(a)*c)/det
        elif exact_reduce(a+b):
            candidate = -c/(a+b)
        elif exact_reduce(a-b):
            candidate = -c/(a-b)
        else:
            continue
        value = exact_reduce(candidate)
        if all(v.is_Rational for v in value.as_real_imag()):
            yield base | {p.name: value}


def _joint_trials(run, differences):
    """Propose rational solutions of small affine systems, then recheck exactly."""
    initial = next(_trials(run))
    # Unit variables need not be distinct. The exact probe still enforces
    # explicit distinctness and any geometric circle order.
    units = [p.name for p in run.initial if p.op == "unit"]
    if units:
        for z in (sp.S.One, -sp.S.One, sp.I, -sp.I):
            yield initial | dict.fromkeys(units, z)
    mapping = _substitution(run, initial)
    variables, unknowns = [], {}
    for point in run.initial:
        if point.op not in ("plane", "real"):
            continue
        symbol = run.basis.names[point]
        x = sp.Dummy(real=True)
        variables.append(x)
        value = x
        if point.op == "plane":
            y = sp.Dummy(real=True)
            variables.append(y)
            value += sp.I*y
            mapping[run.basis.partners[symbol]] = x - sp.I*y
        mapping[symbol] = unknowns[point.name] = value
    if not variables:
        return
    equations = []
    for h in differences:
        numerator = h.as_numer_denom()[0]
        if not numerator.free_symbols <= mapping.keys():
            return
        equation = numerator.xreplace(mapping)
        if equation.is_Pow and equation.exp.is_positive and equation.exp.is_Integer:
            equation = equation.base
        if equation.count_ops() > 120 or any(p.exp != 1 for p in equation.atoms(sp.Pow)):
            return
        equations.extend(equation.as_real_imag())
    try:
        solutions = sp.linsolve(equations, variables)
    except (ValueError, ArithmeticError):
        return
    for solution in solutions:
        for t in (sp.S.Zero, sp.S.One, -sp.S.One, sp.S.Half):
            assignment = dict(zip(variables, solution))
            trial = {k: v.xreplace(assignment).xreplace(dict.fromkeys(variables, t))
                     for k, v in unknowns.items()}
            yield initial | trial


def find_witness(run, assumption_difference, guards):
    """Return one assignment in the specified domain, or None (inconclusive).

    The caller supplies all pre-cancellation nonzero obligations of the
    assumption. A fresh exact domain check also enforces the declarations,
    construction guards and unit-circle order. No arbitrary choice of a
    formal conjugate, real-root sign or circular lift is permitted.
    """
    if (run.exact or run.problem.options or run.out.real_roots or run.out.roots
            or run.lift.angles or len(run.initial) + len(run.parameters) > 16):
        return None
    system = assumption_difference if isinstance(assumption_difference, tuple) else (assumption_difference,)
    expressions = (*system, *guards)
    if not all(isinstance(x, (sp.Expr, int)) for x in expressions):
        return None
    expressions = tuple(sp.Integer(x) if isinstance(x, int) else x for x in expressions)
    system, guards = expressions[:len(system)], expressions[len(system):]
    if any(x.has(sp.Float) for x in expressions) or sum(x.count_ops() for x in expressions) > 1500:
        return None
    for values in chain(_trials(run), _joint_trials(run, system), _linear_trials(run, system[0])):
        mapping = _substitution(run, values)
        try:
            if not all(_test(x, mapping, zero=False) for x in guards):
                continue
            if not all(_test(h, mapping, zero=True) for h in system):
                continue
            probe = Run(run.problem, values, probe=True).check(None)
            if (probe.status == "証明済み" and not probe.pending
                    and compatible(run.out.orders, probe.values)):
                return {name: str(z) for name, z in values.items()}
        except (ValueError, ArithmeticError):
            continue
    return None
