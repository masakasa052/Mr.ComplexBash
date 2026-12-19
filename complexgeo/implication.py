"""Simultaneous equation implications. Existence never supplies a proof coefficient."""
import sympy as sp

from .assumption_witness import find_witness
from .engine import Undefined
from .expressions import _bounded
from .polynomial_certificate import certificate, certified_remainder
from .unit import Unverified


def initial_info(step, others=()):
    if others:
        rows = [initial_info(h) for h in (step, *others)]
        return dict(input="\n".join(row["input"] for row in rows), line=step.line,
                    equations=[{k: row[k] for k in ("input", "line", "used")} for row in rows],
                    used=False, implication=False, domain="未確認", existence="未確認", certificate={})
    return dict(input="assume " + step.args[-1], line=step.line, used=False,
                implication=False, domain="未確認", existence="未確認", certificate={})


def _parts(run, difference):
    # Unit-point inverses and all other denominators are already guarded.
    return tuple(run.reduce(expr).as_numer_denom()[0]
                 for expr in (difference, run.bar(difference)))


def _impossible(ev, h):
    """Sufficient tests only. Failure to detect a contradiction proves nothing."""
    r = ev.run
    if h == 0:
        return None
    if r.exact:
        return "指定配置で仮定が成立しない"
    for value in (h, r.reduce(h+r.bar(h)), r.reduce(h-r.bar(h))):
        if value == 0:
            continue
        valid, reason = ev.nonzero(value)
        if valid:
            return f"仮定から零になるべき {value} が非零（{reason}）"
    norms = set(ev.norms)
    if h.count_ops() < 60:
        norms.update(r.norm(z) for z in h.free_symbols if z in r.basis.partners)
    for d in (h, -h):
        constant, rest = d.as_coeff_Add()
        if constant > 0 and set(sp.Add.make_args(rest)) <= norms:
            return "絶対値の二乗の和に正の定数を加えると零にならない"
    for norm in norms:
        if any(ev.sign(r.reduce(d - norm)) == 1 for d in (h, -h)):
            return "絶対値の二乗と正の定数の和は零にならない"
    return None


def _identity(parts, target, coefficients):
    names = ("F", "Fc") if len(parts) == 2 else tuple(
        f"{component}{i+1}" for i in range(len(parts)//2) for component in ("R", "I"))
    terms = [f"({c})*{name}" for name, c in zip(names, coefficients) if c != 0]
    return dict(verified=True, generators=list(map(str, parts)), target=str(target),
                coefficients=list(map(str, coefficients)),
                identity="G = " + (" + ".join(terms) or "0"))


def _forced_zero(run, parts, d, *, product=False):
    """Test a guard or a small product of guards, without dividing by it."""
    if certificate(parts, d) is not None:
        return True
    # Do not expand squares of a product of sums.
    if d.count_ops() >= 30 or (product and d.has(sp.Add)):
        return False
    square = run.norm(d)
    if any(certificate(parts, z) is not None for z in (d**2, square.as_numer_denom()[0])):
        return True
    for part in parts:
        # A sum of known squared moduli vanishes only term by term.
        for value in (part, -part):
            if value.is_Add and square in value.args and all(
                    z == square or z in run.expression_norms for z in value.args):
                return True
        # A pure power of a single variable is still just one monomial.
        base, exponent = part.as_coeff_Mul()[1].as_base_exp()
        if d.is_Symbol and base == d and exponent.is_Integer and exponent > 2:
            return True
    return False


def _vanishing_inputs(left, right, values):
    """Read the original sum before expansion destroys squared moduli.

    A sum of positive multiples of positive powers of |z|² is zero
    only if each z vanishes. Never split a product of two norms.
    """
    if left.op == "int" and left.args == (0,):
        left, right = right, left
    if right.op != "int" or right.args != (0,):
        return set()
    found = set()
    stack = [left]
    while stack:
        node = stack.pop()
        if node.op == "abs2" and id(node) in values:
            found.add(values[id(node)])
        elif node.op == "+":
            stack.extend(node.args)
        elif node.op == "pos" or (node.op == "^" and node.args[1] > 0):
            stack.append(node.args[0])
        elif node.op == "*":
            a, b = node.args
            if b.op == "int":
                a, b = b, a
            if a.op != "int" or a.args[0] <= 0:
                return set()
            stack.append(b)
        else:
            return set()
    return found


def _check_divisors(run, info, parts, guards, *, premise, zeros, prior=()):
    """A guard d is impossible if a positive power of d or d*conj(d) must vanish.

    Also test the product: different components may kill different guards.
    Include cross-premise products even if no joint witness is available.
    These are sufficient checks only. Unresolved guards remain obligations.
    """
    if not guards or not any(parts):
        return

    def reject(message):
        if premise:
            info["existence"] = "矛盾"
        info["domain"] = "未定義"
        raise Unverified(message)

    # Substitute only in polynomial numerators. These consequences are
    # used solely to reject impossible domains, never as proof generators.
    substitutions = {z: sp.S.Zero for z in zeros if z.is_Symbol}
    factors, combined = [], []
    for i, item in enumerate((*guards, *prior)):
        value = item.reduced if item.reduced is not None else item.divisor
        if not value.free_symbols:
            continue
        numerator = value.as_numer_denom()[0]
        if item.origin in ("D", "G"):
            combined.append(numerator)
        if i >= len(guards):
            continue  # Already checked individually with the premise.
        forced = (value in zeros or -value in zeros or
                  (substitutions and numerator.xreplace(substitutions) == 0))
        if forced or _forced_zero(run, parts, numerator):
            reject(f"仮定の下では {item.operation} の {item.raw} が零。非零条件と両立しない")
        if item.origin == "D" and item.reason == "非零性を確認できない":
            factors.append(numerator)

    # Keep the original, smaller test even when the combined product is large.
    groups = [factors]
    if combined != factors:
        groups.append(combined)
    for group in groups:
        if not 1 < len(group) <= 6 or sum(x.count_ops() for x in group) > 15:
            continue
        if _forced_zero(run, parts, sp.prod(group), product=True):
            reject("仮定の下で分母の積が零。全分母を同時に非零にできない")


def _guard_reason(info, parts, d):
    """A checked identity 1 = sum(q_i F_i) + t d rules out d=0."""
    if "equations" in info:
        quotients = certificate((*parts, d), sp.S.One)
        if quotients is not None and quotients[-1] != 0:
            for i, row in enumerate(info["equations"]):
                row["used"] |= any(q != 0 for q in quotients[2*i:2*i+2])
            return f"連立仮定より ({d})*({quotients[-1]}) = 1"
        return None
    for part in parts:
        constant = part.xreplace(dict.fromkeys(part.free_symbols, sp.S.Zero))
        if not constant or part == constant:
            continue
        quotients = certificate((d, sp.S.Zero), part-constant)
        if quotients is not None:
            return f"仮定より ({d})*({quotients[0]}) = {-constant}"
    return None


def _discharge(run, info, parts, guards):
    for item in guards:
        if item.origin != "D" or item.reason != "非零性を確認できない":
            continue
        reason = _guard_reason(info, parts, item.reduced.as_numer_denom()[0])
        if not reason:
            continue
        label = f"{item.operation}　分母 {item.raw} ≠ 0"
        old = "追加条件　" + label + "（未確認）"
        item.reason = reason
        info["used"] = True
        new = f"{label}（{reason}）"
        run.out.pending.remove(old)
        run.out.condition_refs[new] = item
        entries = run.out.proof["conditions"]
        entries[entries.index(old)] = new
        run.out.checks.append(new)


def _negative_discriminant(run, parts):
    """Find a univariate quadratic consequence in a declared real variable."""
    real = {run.basis.names[p] for p in run.initial if p.op == "real"}
    if not real or len(parts) > 12 or sum(x.count_ops() for x in parts) > 80:
        return None
    for linear in parts:
        for x in sorted(linear.free_symbols & real, key=sp.default_sort_key):
            coefficient = linear.coeff(x)
            if not coefficient.is_Rational or not coefficient:
                continue
            rest = linear - coefficient*x
            if rest.has(x) or rest.count_ops() > 3:
                continue
            for part in parts:
                if not part.has(x) or any(p.exp not in (1, 2) for p in part.atoms(sp.Pow)):
                    continue
                reduced = part.xreplace({x: -rest/coefficient})
                if len(reduced.free_symbols) != 1 or not reduced.free_symbols <= real:
                    continue
                y, = reduced.free_symbols
                poly = sp.Poly(reduced, y)
                if poly.degree() != 2 or not all(c.is_Rational for c in poly.all_coeffs()):
                    continue
                if poly.discriminant() < 0 and certificate(parts, poly.as_expr()) is not None:
                    return f"実変数 {y} の {poly.as_expr()} = 0 は判別式が負"
    return None


def _note_use(info, coefficients):
    info["used"] |= any(q != 0 for q in coefficients)
    for i, row in enumerate(info.get("equations", ())):
        row["used"] |= any(q != 0 for q in coefficients[2*i:2*i+2])


def _require_existence(ev, info):
    if info["existence"] != "確認済み":
        condition = "仮定と定義域を同時に満たす配置の存在は未確認"
        ev.run.out.pending.append(condition)
        ev.proof["conditions"].append(condition)


def _calculate(ev, info, parts, value):
    """Reduce N and D separately. On the original domain D' = D != 0."""
    r = ev.run
    original = r.reduce(value)
    _bounded(original)
    n, d = original.as_numer_denom()
    nr, qn = certified_remainder(parts, n, original.free_symbols)
    dr, qd = certified_remainder(parts, d, original.free_symbols)
    if dr == 0:
        info["domain"] = "未定義"
        raise Unverified("仮定の下で計算式の分母が零")
    for coefficients in (qn, qd):
        _note_use(info, coefficients)
    simplified = r.pretty(nr/dr)
    _bounded(simplified)
    _require_existence(ev, info)
    info["reductions"] = dict(numerator=_identity(parts, n-nr, qn),
                              denominator=_identity(parts, d-dr, qd))
    info["symbolic"] = bool(simplified.free_symbols)
    r.out.checks.append("仮定による分子と分母の変形を再乗算して確認")
    r.out.calculation = simplified
    return True


def _prove(ev, info):
    r, goal = ev.run, ev.goal
    assumption = goal.hypothesis
    if r.out.real_roots:
        raise Unverified("実平方根の関係式を伴う仮定付き証明は未対応")
    for step in goal.definitions:
        if step.name in goal.premise_lets:
            ev.define(step)
    equations = (assumption, *goal.further_hypotheses)
    if len(equations) > 32:
        raise Unverified("連立等式の計算上限は32件")
    differences = []
    zeros = set()
    for step in equations:
        _, left, right, _ = step.args
        values = {}
        value = r.reduce(ev.evaluate(left, step.line, norm_inputs=values)
                         - ev.evaluate(right, step.line, norm_inputs=values))
        zeros.update(_vanishing_inputs(left, right, values))
        _bounded(value)
        differences.append(value)
    zeros.update([r.bar(z) for z in zeros])
    info["domain"] = "追加条件あり" if r.out.pending else "確認済み"
    for index, value in enumerate(differences):
        row = info["equations"][index] if goal.further_hypotheses else info
        row["difference"] = str(value)
        if reason := _impossible(ev, value):
            info["existence"] = "矛盾"
            raise Unverified(f"仮定が成立しない　{equations[index].line}行目　{reason}")
    if goal.further_hypotheses:
        h = tuple(differences)
        generators = []
        for value in h:
            bar = r.bar(value)
            for component in ((value+bar)/2, (value-bar)/(2*sp.I)):
                numerator = r.reduce(component).as_numer_denom()[0]
                _bounded(numerator)
                generators.append(numerator)
        parts = tuple(generators)
        contradiction = certificate(parts, sp.S.One)
        if contradiction is not None:
            info["existence"] = "矛盾"
            info["contradiction"] = _identity(parts, sp.S.One, contradiction)
            raise Unverified("連立仮定が矛盾する（等式から 1 = 0 が従う）")
    else:
        h = differences[0]
        parts = _parts(r, h)
    # A divisor of a let used only in the conclusion is a target obligation,
    # even when the let appeared above the assumption in the input.
    prior = [c for c in r.out.conditions if c.origin in ("D", "G")]
    _check_divisors(r, info, parts, prior, premise=True, zeros=zeros)
    if r.exact:
        witness = {name: str(v) for name, v in r.values.items()}
    else:
        witness = find_witness(r, h, [c.divisor for c in prior])
    if witness is None and goal.further_hypotheses:
        reason = _negative_discriminant(r, parts)
        if reason:
            info["existence"] = "矛盾"
            raise Unverified(reason)
    if witness is not None:
        info.update(existence="確認済み", witness=witness)

    start = len(r.out.conditions)
    info["domain"] = "未確認"
    for step in goal.definitions:
        if step.name not in goal.premise_lets:
            ev.define(step)
    calculating = goal.target.op == "calculate"
    if calculating:
        a = ev.evaluate(goal.target.args[0], goal.target.line)
    else:
        relation, lhs, rhs, _ = goal.target.args
        a = ev.evaluate(lhs, goal.target.line)
        b = r.bar(a) if relation == "real" else ev.evaluate(rhs, goal.target.line)
    obligations = r.out.conditions[start:]
    _check_divisors(r, info, parts, obligations, premise=False, prior=prior, zeros=zeros)
    _discharge(r, info, parts, obligations)
    unresolved = [c for c in obligations if c.origin == "D" and c.reason == "非零性を確認できない"]
    if witness is not None and unresolved:
        joint = find_witness(r, h, [c.divisor for c in (*prior, *obligations)])
        if joint is not None:
            info["domain_witness"] = joint
    info["domain"] = "追加条件あり" if r.out.pending else "確認済み"
    if calculating:
        return _calculate(ev, info, parts, a)
    difference = r.reduce(a-b)
    _bounded(difference)
    target, denominator = difference.as_numer_denom()
    info["denominator"] = str(denominator)
    ev.proof["reduced"] = str(difference)
    coefficients = certificate(parts, target)
    power = 1
    if (coefficients is None and goal.further_hypotheses and not r.exact
            and target.count_ops() < 12):
        # Vanishing of a square of the target is sufficient over C.
        power = 2
        target = target**power
        coefficients = certificate(parts, target)
    if coefficients is None:
        if r.exact:
            return False
        if goal.further_hypotheses:
            # A nonzero remainder alone is never a counterexample. Require
            # a joint exact assignment with the original difference nonzero.
            counter = find_witness(r, h, [difference, *(c.divisor for c in (*prior, *obligations))])
            if counter is not None:
                info.update(counterexample=counter, existence="確認済み")
                return False
        raise Unverified("仮定から得た式の多項式倍の和として検証できない。余りの非零だけでは反例にならない")
    info["certificate"] = _identity(parts, target, coefficients)
    if power == 2:
        info["certificate"]["power"] = power
        info["certificate"]["identity"] = info["certificate"]["identity"].replace("G =", "G² =")
    _note_use(info, coefficients)
    _require_existence(ev, info)
    info["implication"] = True
    r.out.equations.append(ev.proof["equation"].rsplit("=", 1)[0].strip())
    r.out.residuals.append(sp.S.Zero)
    r.out.checks.append("多項式の係数を再乗算して確認　" + info["certificate"]["identity"])
    ev.proof.update(verified=True, reduced="0")
    # A checked polynomial identity holds on the stated domain. A search
    # miss says nothing about its validity or the existence of a point.
    return True


def prove_implication(ev):
    info = ev.run.out.assumption = initial_info(ev.goal.hypothesis, ev.goal.further_hypotheses)
    try:
        return _prove(ev, info)
    except Undefined:
        info["domain"] = "未定義"
        raise
