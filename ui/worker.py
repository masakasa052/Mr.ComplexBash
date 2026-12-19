"""Shared symbolic adapter for the local subprocess and the Pyodide worker."""
import ast
from inspect import signature
import json
import re
import sys

import sympy as sp

from complexgeo.problem_text import coordinates_text, solve_text
from complexgeo.text_input import InputError, _goal_kind
from complexgeo.unit import Unverified


def _label(name):
    """Do not let TeX merge x and x_, or turn the identifier pi into π."""
    def part(word):
        return word if len(word) == 1 else r"\mathrm{" + word + "}"

    sub = re.fullmatch(r"([A-Za-z][A-Za-z0-9]*)_([A-Za-z0-9]+)(['′]*)", name)
    if sub:
        base, index, primes = sub.groups()
        return part(base) + "_{" + part(index) + "}" + primes.replace("′", "'")
    # Include underscores that the basis appends to disambiguate free symbols.
    return re.sub(r"[A-Za-z0-9]+", lambda m: part(m[0]), name).replace(
        "_", r"\_").replace("′", "'")


def _latex(text, coordinates=(), conjugates=None):
    """Print the adapter's renamed exact expression, never evaluate source text.

    Identifiers (including Python keywords and primed names) are opaque symbols.
    Only the arithmetic emitted by Mr.ComplexBash is accepted. Neither sympify(str)
    nor eval is used on anything derived from the editor.
    """
    symbols = {}

    def token(match):
        name = match[0]
        key = f"v{len(symbols)}"
        if name == "I":
            symbols[key] = sp.I
        elif name == "sqrt(3)":
            symbols[key] = sp.sqrt(3)
        else:
            symbols[key] = sp.Symbol(name)
        return key

    def expr(node):
        if isinstance(node, ast.Name):
            return symbols[node.id]
        if isinstance(node, ast.Constant) and type(node.value) is int:
            return sp.Integer(node.value)
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
            return -expr(node.operand)
        if isinstance(node, ast.BinOp):
            x, y = expr(node.left), expr(node.right)
            if isinstance(node.op, ast.Add):
                return x + y
            if isinstance(node.op, ast.Sub):
                return x - y
            if isinstance(node.op, ast.Mult):
                return x * y
            if isinstance(node.op, ast.Div):
                return x / y
            if isinstance(node.op, ast.Pow) and y.is_Integer:
                return sp.Pow(x, y, evaluate=False)
        raise ValueError("unexpected coordinate token")

    tokens = re.sub(r"sqrt\(3\)|[a-zA-Z_][a-zA-Z0-9_'′]*", token, text)
    value = expr(ast.parse(tokens, mode="eval").body)
    def display(name):
        if conjugates and name in conjugates:
            return r"\overline{" + _label(conjugates[name]) + "}"
        # Only relabel a conjugate when its base is a returned coordinate
        # symbol and the spelling does not itself denote a point coordinate.
        if name.endswith("_bar") and name[:-4] in coordinates and name not in coordinates:
            return r"\overline{" + _label(name[:-4]) + "}"
        # A prime already occupies the superscript. Keep it attached to
        # the identifier when SymPy prints a power, as in the input preview.
        label = _label(name)
        return "{" + label + "}" if label.endswith("'") else label

    names = {symbol: display(symbol.name) for symbol in value.free_symbols}
    return sp.latex(value, imaginary_unit="ri", symbol_names=names)


def valid_payload(path, payload):
    """Validate the transport shape. Invalid modes get explicit input errors."""
    if isinstance(payload, str):
        return path == "/prove"
    if not isinstance(payload, dict) or not isinstance(payload.get("source"), str):
        return False
    extra = payload.keys() - {"source", "construction_mode"}
    if path == "/prove":
        return not extra
    return (path == "/coordinates" and extra == {"names"}
            and isinstance(payload["names"], list)
            and all(isinstance(n, str) for n in payload["names"]))


def _mode_args(operation, mode):
    if mode not in ("legacy", "problem", "strict"):
        raise InputError(1, "construction_mode は legacy、problem、strict のいずれかを指定する")
    # A pre-24 engine can still perform the original and strict checks.
    # Never retry with weaker assumptions after an error in the engine.
    parameters = signature(operation).parameters
    if "construction_mode" in parameters:
        return {"construction_mode": mode}
    if mode == "legacy":
        return {}
    if mode == "strict" and "strict_constructions" in parameters:
        return {"strict_constructions": True}
    raise InputError(1, f"この証明エンジンは construction_mode={mode} に未対応")


def coordinates(source, names, construction_mode="legacy"):
    # Ignore a trailing proof still being edited. HTTP [] requests all points.
    rows = source.splitlines()
    # The last row can also be a construction, e.g. "prove on AB".
    # Use the same command classifier as the text reader, ignoring comments.
    for i in reversed(range(len(rows))):
        command = rows[i].partition("#")[0].strip()
        if command:
            if _goal_kind(command) == "prove":
                rows[i] = ""
            break
    return coordinates_text("\n".join(rows), names=names or None,
                            **_mode_args(coordinates_text, construction_mode))


def compute(payload, *, path=None):
    """The optional endpoint disambiguates requests at the browser boundary."""
    try:
        if path is None:
            path = "/coordinates" if isinstance(payload, dict) and "names" in payload else "/prove"
        if not valid_payload(path, payload):
            raise InputError(1, "証明または座標計算の入力形式が正しくない")
        if path == "/coordinates":
            result = coordinates(**payload)
        elif isinstance(payload, str):
            result = solve_text(payload)
        else:
            mode = payload.get("construction_mode", "legacy")
            result = solve_text(payload["source"], **_mode_args(solve_text, mode))
    except InputError as exc:
        return dict(status="入力エラー", line=exc.line, message=str(exc))
    except Unverified as exc:
        return dict(status="判定不能", setup="", assumptions=[], pending=[str(exc)],
                    coordinates={}, latex={}, seconds=0, goals=[], checks=[])
    return format_result(result)


def format_result(result):
    if "results" in result:
        for entry in result["results"]:
            format_result(entry["result"])
        return result
    symbols = set(result.get("coordinates", {}).values())
    def typeset(text):
        return _latex(text, symbols, result.get("conjugates"))

    if "calculation" in result:
        try:
            result["calculation_tex"] = typeset(result["calculation"])
        except (ValueError, KeyError, SyntaxError, TypeError, RecursionError, OverflowError):
            pass
    proof = result.get("proof")
    if proof:
        # Preserve the engine's strings, including exceptional or unknown forms.
        for name, text in [*proof.get("definitions", {}).items(), (None, proof.get("reduced"))]:
            if not text:
                continue
            try:
                formatted = "\n".join(typeset(row) for row in text.splitlines())
            except (ValueError, KeyError, SyntaxError, TypeError, RecursionError, OverflowError):
                continue
            if name is None:
                proof["reduced_tex"] = formatted
            else:
                proof.setdefault("definition_tex", {})[name] = formatted
    if "coordinates" in result:
        latex = result["latex"] = {}
        for name, text in result["coordinates"].items():
            try:
                latex[name] = typeset(text)
            except (ValueError, KeyError, SyntaxError, TypeError, RecursionError, OverflowError):
                # New arithmetic can still be shown verbatim in the text field.
                continue
    # Keep the exact strings intact. Only format the positive radical's
    # argument, so the formatter cannot choose a different square-root branch.
    for field in ("roots", "scalars"):
        for name, text in result.get(field, {}).items():
            if not (text.startswith("sqrt(") and text.endswith(")")):
                continue
            try:
                radical = r"\sqrt{" + typeset(text[5:-1]) + "}"
            except (ValueError, KeyError, SyntaxError, TypeError, RecursionError, OverflowError):
                continue
            if field == "roots":
                result.setdefault("root_latex", {})[name] = _label(name) + " = " + radical
            else:
                result.setdefault("latex", {})[name] = radical
    return result


def stream(source, emit):
    """Observe one serial request and restore both hooks on exit. Never start a second proof."""
    from copy import copy
    from unittest.mock import patch
    from complexgeo import problem_text as adapter
    from complexgeo.engine import Run

    compile_text = adapter.compile_text
    point = Run.point
    compiled = None
    labels = {}

    def compile_once(*args, **kwargs):
        nonlocal compiled
        compiled = compile_text(*args, **kwargs)
        if not compiled.program.goal or compiled.program.goal.op != "calculate":
            labels.update((p.name, n) for n, p in compiled.points.items())
        return compiled

    def observe(run, node, local=False):
        name = labels.get(node.name)
        # A witness probe substitutes one configuration. Its coordinates
        # must never replace the symbolic ones while a proof is in progress.
        if run.probe or local or not name or node.name in run.out.coordinates:
            return point(run, node, local)
        emit(dict(current=name))
        value = point(run, node, local)
        # Use the same symbol names and root definitions as the final report.
        # Keep incomplete conditions out of the proof status.
        try:
            partial = copy(run.out)
            partial.conditions = []
            report = adapter._report(compiled, partial, [name])
            if name in report['coordinates']:
                event = format_result({key: report[key] for key in ('coordinates', 'roots', 'conjugates') if key in report})
                emit(event)
        except (AttributeError, ValueError, KeyError, IndexError, TypeError, ArithmeticError):
            # An incomplete basis may lack a rotation parameter. Retry at completion.
            pass
        return value

    with patch.object(adapter, 'compile_text', compile_once), patch.object(Run, 'point', observe):
        final = compute(source)
    emit(dict(final=final))


def resident():
    """One request at a time. No compiled problem, source or result is cached."""
    import unittest.mock

    def emit(event):
        sys.stdout.buffer.write(json.dumps(event, allow_nan=False).encode("ascii") + b"\n")
        sys.stdout.buffer.flush()

    for line in sys.stdin.buffer:
        mode, payload = line[:1], json.loads(line[1:])
        emit({"started": True})
        if mode == b"S":
            stream(payload, emit)
        elif mode == b"J":
            emit({"final": compute(payload)})
        else:
            raise ValueError("Invalid worker mode")
        del payload


if __name__ == "__main__":
    if "--resident" in sys.argv:
        resident()
        sys.exit(0)
    streaming = '--stream' in sys.argv
    if '--standby' in sys.argv:
        import unittest.mock  # Load the progress observer before reading a job.
        tag = sys.stdin.buffer.read(1)
        if tag not in (b"S", b"J"):
            sys.exit(0 if not tag else 1)
        streaming = tag == b"S"
    payload = json.loads(sys.stdin.buffer.read())
    if streaming:
        stream(payload, lambda event: print(json.dumps(event, allow_nan=False), flush=True))
    else:
        sys.stdout.buffer.write(json.dumps(compute(payload), allow_nan=False).encode("ascii"))
