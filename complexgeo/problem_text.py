"""Public JSON adapter for the typed construction language."""
from dataclasses import replace
from itertools import combinations
import re
from time import perf_counter

from sympy import Expr, sqrt

from .condition_groups import Construction, groups, statement_sources
from .guard_evidence import GuardEvidence
from .model import SIMILARITY_RATIOS, Measure
from .nonzero import unit_reason
from .text_compile import Compiled, compile_text
from .text_input import VARIABLES, InputError, parse_text
from .unit import Unverified


def _guards(compiled, result, *, strict_constructions=False, problem_mode=False):
    """Discharge G from the actual proof scope, never from the goal itself."""
    pairs = set()
    for step, _ in compiled.program.assumption_groups():
        if step.op in ("triangle", "cyclic", "unit_points", "order") and len(step.args) > 1:
            names = [compiled.points[n].name for n in step.args if n in compiled.points]
            pairs.update(map(frozenset, combinations(names, 2)))
    for order in result.orders:
        # Added orders remain in result.pending, so these pairs are conditional.
        pairs.update(map(frozenset, combinations(order.points, 2)))

    units = {p.name: result.coordinates[p.name].symbol for p in compiled.objects.values()
             if getattr(p, "op", None) == "unit" and p.name in result.coordinates}
    units.update((n, result.multipliers[n]) for n in compiled.problem._angles)
    sources = {} if strict_constructions else statement_sources(compiled, result.conditions)
    evidence = GuardEvidence(
        lambda v: unit_reason(v, units, result.roots, pairs, result.arc_differences),
        set(units.values()) | set(result.roots.values()),
        {z.symbol for z in result.coordinates.values() if z.symbol == z.expanded == z.conjugate},
    )
    checks, pending, constructions = [], [], []
    for c in result.conditions:
        if c.origin not in ("G", "S"):
            continue
        number = compiled.origins.get(c.operation)
        if c.origin == "S":
            number = compiled.program.goal.line
        c.line = number
        prefix = f"{number}行目　" if number else ""
        text = compiled.display(c.raw) + " ≠ 0"
        label = prefix + text
        if c.origin == "S":
            if c.reason not in ("零", "非零性未確認"):
                checks.append(f"{label}　{compiled.display(c.reason)}")
                result.condition_refs[checks[-1]] = c
            continue
        if c.reason == "零":
            pending.append(f"{label} が成立しないため構成できない")
            result.condition_refs[pending[-1]] = c
            continue
        if c.reason == "定義済みの直線の方向は非零":
            # This follows from the earlier guards of the line, even when
            # those guards are themselves conditional.
            continue
        if c.code == "nonzero_direction":
            # The chosen open arc excludes the vertex by construction.
            checks.append(f"{label}　頂点を含まない弧の中点はその頂点と異なる")
            result.condition_refs[checks[-1]] = c
            continue
        # The original expression is retained on the result. Any cancellation
        # here uses only divisions already guarded in earlier steps.
        value = c.divisor if c.reduced is None else c.reduced
        if c.equivalent is not None:
            value, products = c.equivalent
        reason = c.certificate or unit_reason(value, units, result.roots, pairs, result.arc_differences)
        declared = sources.get((c.operation, c.construction))
        obj = compiled.problem._nodes.get(c.operation)
        if reason and c.equivalent is not None and not c.certificate:
            reason = ("両直線の成立条件の下で、四端点の絶対値は1。"
                      f"{products} ≠ 0 より二弦は平行でない。{reason}")
        if (problem_mode and not reason and not declared and obj is not None
                and (c.construction or c.code == "distinct_centers")):
            reason = evidence.explain(c, obj)
        if reason:
            checks.append(f"{label}　{compiled.display(reason)}")
            result.condition_refs[checks[-1]] = c
        elif declared:
            constructions.append(Construction(c.construction, text, number, declared, c.operation))
            if problem_mode and number == declared:
                evidence.remember(c, obj, declared)
        else:
            pending.append(f"追加条件　{label}（非零性を確認できない）")
            result.condition_refs[pending[-1]] = c
            if problem_mode and c.construction == "circle" and obj is not None:
                # The circle itself remains an explicit obligation.
                evidence.circles[obj] = (c.reduced, number)
    return list(dict.fromkeys(checks)), list(dict.fromkeys(pending)), constructions


def _report(compiled: Compiled, result, names=None, *, strict_constructions=False, problem_mode=False):
    checks, extra, constructions = _guards(compiled, result, strict_constructions=strict_constructions,
                                          problem_mode=problem_mode and not strict_constructions)
    premises = [guard.description() for guard in constructions]
    guards = checks.copy()
    checks.extend(compiled.display(s) for s in result.checks)
    pending = [compiled.display(s) for s in result.pending]
    if result.notes and result.status in ("判定不能", "構成不能"):
        if result.status == "構成不能" or any(c.reason == "零" and c.origin == "G"
                                             for c in result.conditions):
            pending.append(compiled.display(result.notes[-1]))
    pending.extend(extra)
    status = result.status
    if status == "証明済み" and pending:
        status = "追加条件の下で証明済み"
    if not compiled.goals:
        status = {"証明済み": "座標計算済み",
                  "追加条件の下で証明済み": "追加条件付きで座標計算済み"}.get(status, status)

    # Translate symbols only, never replace a substring inside another name.
    aliases = {}
    witness_labels = {}
    parameters = []
    conjugates = {}
    used = {str(s) for z in result.coordinates.values()
            for s in z.expanded.free_symbols | z.conjugate.free_symbols}
    used.update(map(str, result.real_roots))

    def parameter_name(symbol, name):
        # Keep new labels distinct from all free coordinates and conjugates.
        while name in used:
            name += "_"
        used.add(name)
        aliases[str(symbol)] = name
        return name

    for step in compiled.program.steps:
        if step.name is not None and step.name not in compiled.objects:
            continue
        if step.op in VARIABLES:
            node = compiled.objects[step.name]
            if node.name in result.coordinates:
                symbol = result.coordinates[node.name].symbol
                if node.name != step.name:
                    aliases[str(symbol)] = step.name
                    if step.op == "var":
                        aliases[str(result.coordinates[node.name].conjugate)] = step.name + "_bar"
                witness_labels[node.name] = step.name
                label = aliases.get(str(symbol), symbol)
                parameters.append({"var": f"{label} ∈ ℂ", "realvar": f"{label} ∈ ℝ",
                                   "unitvar": f"|{label}| = 1"}[step.op])
        if step.op == "angle":
            symbol = result.multipliers[compiled.objects[step.name].name]
            parameters.append(f"{symbol} = exp(i·{step.name})、|{symbol}| = 1")
        if step.op == "on_line":
            point = compiled.points[step.name]
            parameter = result.coordinates.get(point.args[1].name)
            if parameter:
                name = parameter_name(parameter.symbol, "t_" + step.name)
                witness_labels[point.args[1].name] = name
                parameters.append(f"{name} ∈ ℝ（{step.name}）")
        if step.op == "on_circle":
            point = compiled.points[step.name]
            if point.name in result.coordinates:
                symbol = result.multipliers["_angle_" + point.name]
                name = parameter_name(symbol, "u_" + step.name)
                witness_labels["_angle_" + point.name] = name
                parameters.append(f"|{name}| = 1（{step.name}）")
    for label, point in compiled.points.items():
        if point.name != label and not point.args and point.name in result.coordinates:
            sym = str(result.coordinates[point.name].symbol)
            aliases[sym] = label
            aliases[sym + "_bar"] = label + "_bar"
            if point.name in result.roots:
                aliases[str(result.roots[point.name])] = "s_" + label

    # A calculation may request no point coordinates at all. Record the
    # actual conjugate pairs after aliasing, independently of visible rows.
    for node in compiled.objects.values():
        if getattr(node, "op", None) == "plane" and node.name in result.coordinates:
            point = result.coordinates[node.name]
            if point.expanded == point.symbol and point.conjugate.is_Symbol:
                bar, symbol = str(point.conjugate), str(point.symbol)
                conjugates[aliases.get(bar, bar)] = aliases.get(symbol, symbol)

    def display_expr(expr):
        if isinstance(expr, Expr):
            # Coordinate expressions can feed a later construction (e.g. a
            # squared length) whose integers exceed the safe display budget.
            from .expressions import _bounded
            _bounded(expr)
        return re.sub(r"\w+", lambda m: aliases.get(m[0], m[0]), str(expr)) if aliases else str(expr)

    coordinates = {label: display_expr(result.coordinates[p.name].expanded)
                   for label, p in compiled.points.items() if p.name in result.coordinates
                   and (names is None or label in names)}
    def display_measure(m):
        square = result.squared_measures[m.name]
        if m.op in SIMILARITY_RATIOS and square.is_Rational and sqrt(square).is_Rational:
            return str(sqrt(square))
        return f"sqrt({display_expr(square)})"

    measures = {label: display_measure(m)
                for label, m in compiled.objects.items() if isinstance(m, Measure)
                and m.name in result.squared_measures and (names is None or label in names)}
    setup = "、".join([compiled.setup, *parameters])
    if premises:
        setup += "。問題文で指定した作図の成立を仮定"
    if result.roots:
        setup += "。基準円上で同じ点の平方根を共有"
    supplements = {}
    if conjugates:
        supplements["conjugates"] = conjugates
    if result.real_roots:
        roots = {str(k): f"sqrt({display_expr(d)})" for k, d in result.real_roots.items()}
        supplements["roots"] = roots
        setup += "。実平方根（正、共役は自身） " + "、".join(f"{k} = {d}" for k, d in roots.items())
    if measures:
        supplements["scalars"] = measures
    info = None
    if compiled.program.hypothesis:
        from .implication import initial_info
        info = dict(result.assumption or initial_info(compiled.program.hypothesis, compiled.program.hypotheses[1:]))
        for key in ("difference", "denominator"):
            if key in info:
                info[key] = display_expr(info[key])
        for row in info.get("equations", ()):
            if "difference" in row:
                row["difference"] = display_expr(row["difference"])
        certificates = [(info, "certificate"), (info, "contradiction")]
        if "reductions" in info:
            reductions = info["reductions"] = dict(info["reductions"])
            certificates.extend((reductions, key) for key in reductions)
        for container, field in certificates:
            if not (cert := container.get(field)):
                continue
            container[field] = {
                key: ([display_expr(s) for s in value] if isinstance(value, list)
                      else display_expr(value) if isinstance(value, str) else value)
                for key, value in cert.items()
            }
        for key in ("witness", "domain_witness", "counterexample"):
            if key in info:
                info[key] = {witness_labels.get(k, compiled.display(k)): v
                             for k, v in info[key].items()}
        if result.status == "構成不能":
            info["domain"] = "未定義"
        elif extra and info["domain"] == "確認済み":
            info["domain"] = "追加条件あり"
        elif premises and info["domain"] == "確認済み":
            info["domain"] = "作図の成立を仮定"
        supplements["assumption"] = info
    details = guards + [compiled.display(s) for s in result.checks
                        if getattr(result.condition_refs.get(s), "origin", None) in ("D", "A")]
    supplements["condition_groups"] = groups(compiled, result, details, pending, info, display_expr,
                                             constructions)
    if compiled.goals and (result.proof.get("equation") or compiled.program.goal.op in (
            "expression", "collinear", "parallel", "perpendicular")):
        proof = result.proof
        conditions = guards + premises + proof.get("conditions", pending) + extra
        supplements["proof"] = dict(
            input=compiled.goal_input,
            equation=display_expr(compiled.display(proof.get("equation", ""))),
            reduced=display_expr(proof.get("reduced", "")),
            verified=proof.get("verified", False),
            definitions={k: display_expr(v) for k, v in proof.get("definitions", {}).items()},
            conditions=list(dict.fromkeys(display_expr(s) for s in conditions)))
        if proof.get("directions"):
            supplements["proof"]["directions"] = {
                key: compiled.display(name) for key, name in proof["directions"].items()
            }
    goals = [f"{title}　{status}" for title, _ in compiled.goals]
    if compiled.goals and compiled.program.goal.op == "calculate":
        goals = []
        if result.calculation is not None and status in ("証明済み", "追加条件の下で証明済み"):
            supplements["calculation"] = display_expr(result.calculation)
            status = "条件付きの計算結果" if pending else "計算結果"
    return dict(status=status, setup=setup, assumptions=compiled.assumptions + premises,
                pending=list(dict.fromkeys(display_expr(s) for s in pending)),
                goals=goals, coordinates=coordinates,
                seconds=result.elapsed_seconds, checks=list(dict.fromkeys(map(display_expr, checks))),
                **supplements)


def _request(source, coordinates_only, names=None, *, strict_constructions=False,
             construction_mode="legacy"):
    try:
        program = parse_text(source, require_goal=not coordinates_only,
                             construction_mode=construction_mode, _recover_goals=True)
    except InputError as error:
        return dict(status="入力エラー", line=error.line, message=str(error))

    def evaluate(goal):
        return _evaluate(source, program, goal, coordinates_only, names,
                         strict_constructions, construction_mode)

    if coordinates_only or not program.more_goals:
        return evaluate(program.goal)
    rows = []
    for goal in program.goals:
        kind = goal.args[0] if goal.op == "error" else (
            "calculate" if goal.op == "calculate" else "prove")
        try:
            result = evaluate(goal)
        except Exception as exc:
            # Isolate a backend failure without misreporting a mathematical negative.
            result = dict(status="評価エラー", line=goal.line,
                          message=f"{type(exc).__name__}: {exc}")
        rows.append(dict(line=goal.line, kind=kind, result=result))
    return dict(results=rows)


def _evaluate(source, program, goal, coordinates_only, names, strict_constructions, construction_mode):
    try:
        single = replace(program, goal=goal, more_goals=())
        compiled = compile_text(source, coordinates_only=coordinates_only,
                                construction_mode=construction_mode, _program=single)
        strict_constructions = strict_constructions or construction_mode == "strict"
        calculation = not coordinates_only and compiled.program.goal.op == "calculate"
        if calculation and not compiled.goals:
            names = [compiled.program.goal.name]
        elif not coordinates_only:
            _, target = compiled.goals[0]
            return _report(compiled, compiled.problem.prove(target),
                           strict_constructions=strict_constructions, problem_mode=construction_mode == "problem")
        from .engine import Run
        from .radical_run import RadicalRun
        choices = dict(compiled.points)
        choices.update((n, m) for n, m in compiled.objects.items() if isinstance(m, Measure))
        if names is None:
            names = list(choices)
        if not isinstance(names, (list, tuple)) or any(
                not isinstance(n, str) or n not in choices for n in names):
            raise InputError(1, "names には定義済みの点・長さ・比の名前を配列で指定する")
        start = perf_counter()
        runner = RadicalRun if compiled.problem.options else Run
        result = runner(compiled.problem, None).check(None, requested=tuple(choices[n] for n in names))
        result.elapsed_seconds = perf_counter() - start
        report = _report(compiled, result, names, strict_constructions=strict_constructions,
                         problem_mode=construction_mode == "problem")
        if calculation:
            value = report["coordinates"].pop(names[0], None)
            if value is not None and report["status"] in ("座標計算済み", "追加条件付きで座標計算済み"):
                report["calculation"] = value
                report["status"] = "条件付きの計算結果" if report["pending"] else "計算結果"
        return report
    except InputError as error:
        return dict(status="入力エラー", line=error.line, message=str(error))
    except Unverified as error:
        return dict(status="判定不能", setup="", assumptions=[], pending=[str(error)],
                    goals=[], coordinates={}, seconds=0., checks=[])


def solve_text(source, *, strict_constructions=False, construction_mode="legacy"):
    """Return a single report or ordered results with one isolated report per goal."""
    return _request(source, False, strict_constructions=strict_constructions,
                    construction_mode=construction_mode)


def coordinates_text(source, names=None, *, strict_constructions=False, construction_mode="legacy"):
    """Compute coordinates with the same construction policy as solve_text."""
    return _request(source, True, names, strict_constructions=strict_constructions,
                    construction_mode=construction_mode)
