"""Closed grammar for coordinate expressions. Only integer literals are converted."""
from dataclasses import dataclass
import re


NAME = r"[A-Za-z][A-Za-z0-9_]*['′]*"
_TOKEN = re.compile(rf"\s+|{NAME}|[0-9]+|!=|[=+*/^()\->]|.")
_FUNCTIONS = {"conj", "abs2", "re", "im"}
_PRIORITY = {"+": 1, "-": 1, "*": 2, "/": 2, "pos": 3, "neg": 3}


@dataclass(frozen=True)
class Expr:
    op: str
    args: tuple


def _integer(token):
    try:
        return int(token)
    except ValueError as exc:
        raise ValueError("整数の桁数が多すぎる") from exc


def _parse(tokens, reference):
    """Iterative operator stack. A power binds before a leading sign."""
    values, operators = [], []

    def apply():
        op = operators.pop()
        if op in ("neg", "pos") or op in _FUNCTIONS:
            values.append(Expr(op, (values.pop(),)))
        else:
            right = values.pop()
            values.append(Expr(op, (values.pop(), right)))

    need_value = True
    i = 0
    while i < len(tokens):
        token = tokens[i]
        i += 1
        if need_value:
            if token in ("+", "-"):
                operators.append("pos" if token == "+" else "neg")
                continue
            if token == "(":
                operators.append(token)
                continue
            if isinstance(token, Expr):
                # A checked angle atom in a goal, never a complex scalar.
                values.append(token)
            elif re.fullmatch(NAME, token):
                if i < len(tokens) and tokens[i] == "(":
                    if token not in _FUNCTIONS:
                        raise ValueError(f"「{token}」は使えない関数。積は * で指定する")
                    operators.extend((token, "("))
                    i += 1
                    continue
                name = reference(token)
                values.append(name if isinstance(name, Expr) else Expr("name", (name,)))
            elif re.fullmatch("[0-9]+", token):
                values.append(Expr("int", (_integer(token),)))
            else:
                raise ValueError(f"「{token}」の位置に点・中間式・整数・括弧内の式が必要")
            need_value = False
        elif token == ")":
            while operators and operators[-1] != "(":
                apply()
            if not operators:
                raise ValueError("閉じ括弧に対応する開き括弧がない")
            operators.pop()
            if operators and operators[-1] in _FUNCTIONS:
                apply()
        elif token == "^":
            if i == len(tokens) or not re.fullmatch("[0-9]+", tokens[i]):
                raise ValueError("^ の直後に正の整数が必要")
            exponent = _integer(tokens[i])
            if exponent == 0:
                raise ValueError("指数は正の整数で指定する")
            i += 1
            if i < len(tokens) and tokens[i] == "^":
                raise ValueError("累乗を繰り返すときは (A^2)^3 のように括弧で区切る")
            values.append(Expr("^", (values.pop(), exponent)))
        elif token in ("+", "-", "*", "/"):
            while operators and _PRIORITY.get(operators[-1], 0) >= _PRIORITY[token]:
                apply()
            operators.append(token)
            need_value = True
        else:
            raise ValueError(f"「{token}」の前に演算子が必要。積は * で指定する")
    if need_value:
        raise ValueError("式が空か、演算子の後に式がない")
    while operators:
        if operators[-1] == "(":
            raise ValueError("閉じ括弧が足りない")
        apply()
    return values.pop()


def _areas(tokens, triple):
    """Resolve point triples before scalar parsing, including inside arg."""
    i = 0
    while i < len(tokens):
        token = tokens[i]
        i += 1
        if token in ("area", "area_signed") and tokens[i:i+1] == ["("]:
            try:
                end = tokens.index(")", i+1)
            except ValueError:
                raise ValueError(f"{token} の閉じ括弧が足りない") from None
            names = triple(token, tokens[i+1:end])
            yield Expr(token, tuple(Expr("name", (n,)) for n in names))
            i = end+1
        else:
            yield token


def parse_expression(source, reference, *, goal=False, triple=None):
    """Return an expression, or a comparison including its original spelling."""
    tokens = [token for token in _TOKEN.findall(source) if not token.isspace()]
    if triple:
        if goal and any(t in ("angle", "dangle", "angle_directed", "arg")
                        and tokens[j+1] == "(" for j, t in enumerate(tokens[:-1])):
            return parse_angle_goal(source, reference, triple)
        tokens = list(_areas(tokens, triple))
    if not goal:
        return _parse(tokens, reference)
    tests = [i for i, t in enumerate(tokens) if t in ("=", "!=", ">")]
    if not tests and tokens[:2] == ["real", "("] and tokens[-1] == ")":
        return "real", _parse(tokens[2:-1], reference), None, source
    if len(tests) != 1:
        raise ValueError("prove には f = g、real(f)、f != 0、f > 0 のいずれか一つを指定する")
    index, = tests
    op = tokens[index]
    lhs = _parse(tokens[:index], reference)
    rhs = _parse(tokens[index+1:], reference)
    if op != "=" and rhs != Expr("int", (0,)):
        raise ValueError(f"{op} の右辺には 0 を指定する")
    return op, lhs, rhs, source


def _angle_side(tokens, reference, triple, kinds):
    """Keep angle atoms opaque to the existing arithmetic parser."""
    stream = []
    i = 0
    while i < len(tokens):
        op = tokens[i]
        i += 1
        if op == "angle_directed":
            op = "dangle"
        if op not in ("angle", "dangle", "arg") or tokens[i:i+1] != ["("]:
            if not (op in ("+", "-", "*", "(", ")") or op.isascii() and op.isdigit()):
                raise ValueError("角の式には角の加減算と * による整数倍だけを指定する")
            stream.append(op)
            continue
        start, depth = i + 1, 1
        i += 1
        while i < len(tokens) and depth:
            depth += (tokens[i] == "(") - (tokens[i] == ")")
            i += 1
        if depth:
            raise ValueError(f"{op} の閉じ括弧が足りない")
        body = tokens[start:i-1]
        if op == "arg":
            args = (_parse(list(_areas(body, triple)), reference),)
        else:
            args = tuple(Expr("name", (name,)) for name in triple(op, body))
        kinds.add(op)
        stream.append(Expr(op, args))
    return _parse(stream, reference)


def _integer_factor(node):
    sign = 1
    while node.op in ("pos", "neg"):
        if node.op == "neg":
            sign = -sign
        node = node.args[0]
    if node.op == "int":
        return sign * node.args[0]


def _linear_terms(root):
    """Flatten without cancellation, including terms with coefficient zero."""
    pending, terms = [(1, root)], []
    while pending:
        k, node = pending.pop()
        op, args = node.op, node.args
        if op in ("arg", "dangle"):
            terms.append(Expr("term", (k, node)))
        elif op in ("+", "-"):
            pending.extend(((k if op == "+" else -k, args[1]), (k, args[0])))
        elif op in ("pos", "neg"):
            pending.append((k if op == "pos" else -k, args[0]))
        elif op == "*":
            factor, part = _integer_factor(args[0]), args[1]
            if factor is None:
                factor, part = _integer_factor(args[1]), args[0]
            if factor is None or _integer_factor(part) is not None:
                raise ValueError("角に掛けられるのは整数だけ。例 2*dangle(ABC)")
            if abs(factor) > 4096 or abs(k*factor) > 4096:
                raise ValueError("角の整数倍が計算上限を超える")
            pending.append((k*factor, part))
        elif op != "int" or args[0] != 0:
            raise ValueError("角の式の定数には 0 だけを指定できる")
    return Expr("sum", tuple(terms))


def parse_angle_goal(source, reference, triple):
    """A separate goal grammar keeps angle units out of complex arithmetic."""
    tokens = [t for t in _TOKEN.findall(source) if not t.isspace()]
    modulus = None
    if tokens[-2:-1] == ["mod"]:
        if tokens[-1] not in ("180", "360"):
            raise ValueError("法は等式の末尾に mod 180 または mod 360 と書く")
        modulus = tokens[-1]
        tokens = tokens[:-2]
    if tokens.count("=") != 1:
        raise ValueError("角または面積の比較は等号を一つ使う")
    i, kinds = tokens.index("="), set()
    left = _angle_side(tokens[:i], reference, triple, kinds)
    right = _angle_side(tokens[i+1:], reference, triple, kinds)
    if "angle" in kinds:
        if modulus or left.op != "angle" or right.op != "angle":
            raise ValueError("通常角は angle(ABC) = angle(DEF) の形で、mod を付けずに比較する")
        return "ordinary", left, right, source
    if "dangle" in kinds and not modulus:
        raise ValueError("angle_directed (dangle) の等式の末尾に mod 180 または mod 360 が必要")
    return "mod" + (modulus or "360"), _linear_terms(left), _linear_terms(right), source
