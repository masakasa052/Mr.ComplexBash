"""Evaluate a closed expression tree with the current run's exact arithmetic."""
import sympy as sp

from .engine import Undefined
from .expression_syntax import Expr
from .unit import Unverified, follows


def _orientation_free(node):
    """Use |s|²=s² and |s|/|s|=s/s, keeping the original divisor node."""
    if node.op == "^" and node.args[0].op == "area" and node.args[1] % 2 == 0:
        return (Expr("area_signed", node.args[0].args),)
    if node.op in ("*", "/", "-"):
        a, b = node.args
        if node.op == "/" and a.op == "int" and a.args == (0,) and b.op == "area":
            return (a, Expr("area_signed", b.args))
        if (a.op == b.op == "area" and
                sorted(x.args for x in a.args) == sorted(x.args for x in b.args)):
            # Identical multisets of vertices give identical absolute areas.
            return (Expr("area_signed", b.args),) * 2
    return node.args


def _postorder(root, *, evaluating=False):
    # Neither a long sum nor a chain of conjugates requires Python recursion.
    stack = [(root, False)]
    while stack:
        node, visited = stack.pop()
        if visited:
            yield node
        else:
            stack.append((node, True))
            args = _orientation_free(node) if evaluating else node.args
            stack.extend((a, False) for a in reversed(args) if isinstance(a, Expr))


def _show(root):
    """Name the actual divisor before simplification, even inside a let."""
    values = []
    for node in _postorder(root):
        op = node.op
        if op == "imaginary":
            # Preserve the binding when a later declaration introduces i.
            # U+2148 cannot be an identifier in the input grammar.
            values.append("ⅈ")
        elif op in ("area", "area_signed"):
            values[-3:] = [f"{op}({', '.join(values[-3:])})"]
        elif op in ("name", "int"):
            values.append(str(node.args[0]))
        elif op in ("+", "-", "*", "/"):
            b, a = values.pop(), values.pop()
            values.append(f"({a} {op} {b})")
        elif op == "^":
            values.append(f"({values.pop()}^{node.args[1]})")
        elif op in ("pos", "neg"):
            sign = "+" if op == "pos" else "-"
            values.append(f"({sign}{values.pop()})")
        else:
            values.append(f"{op}({values.pop()})")
    return values[0]


def _bounded(value, exponent=1):
    """Decline pathological expansions before raising a user expression."""
    if exponent > 4096:
        raise Unverified("累乗が計算上限を超える")
    for n in value.atoms(sp.Rational):
        if max(abs(int(n.p)).bit_length(), int(n.q).bit_length()) * exponent > 12000:
            raise Unverified("分子または分母の桁数が計算上限を超える")
    for power in value.atoms(sp.Pow):
        if power.exp.is_Integer and abs(power.exp)*exponent > 4096:
            raise Unverified("累乗が計算上限を超える")
    if exponent > 1:
        for terms in value.atoms(sp.Add):
            # Upper bound on multinomial terms, saturated before expansion.
            count = 1
            for i in range(1, min(exponent, len(terms.args)-1) + 1):
                count = count * (exponent + len(terms.args) - i) // i
                if count > 20000:
                    raise Unverified("多項式の展開が計算上限を超える")


class Evaluation:
    def __init__(self, run, goal, points=None):
        self.run = run
        self.goal = goal
        self.points = dict(zip(goal.names, goal.args if points is None else points))
        self.values = run.let_values
        self.norms = run.expression_norms
        self.area_signs = {}
        self.proof = run.out.proof
        self.proof.setdefault("definitions", {})
        self.proof.setdefault("conditions", [])

    def reduced(self, expr, *, pretty=False):
        """Keep sufficient factor proofs when the reducer expands a product."""
        r = self.run
        value = r.pretty(expr) if pretty else r.reduce(expr)
        if expr in r.nonzero_rules:
            r.nonzero_rules.setdefault(value, r.nonzero_rules[expr])
        return value

    def sign(self, value):
        if value in self.area_signs:
            return self.area_signs[value]
        if self.run.out.real_roots:
            return self.run.sign(value)
        if value == 0:
            return 0
        if not value.free_symbols:
            if value.is_positive:
                return 1
            if value.is_negative:
                return -1
        return None

    def nonzero(self, value):
        """Return True, False or None and evidence. A nonzero polynomial
        alone is never evidence that a particular divisor is nonvanishing.
        """
        r = self.run
        if value == 0:
            return False, "零に簡約"
        if r.out.real_roots.keys() & value.free_symbols:
            if self.sign(r.norm(value)) == 0:
                return False, "指定した実根で長さの二乗が零"
            branch = r._branch(value)
            if branch == "zero":
                return False, "指定した実根で零"
            if branch == "nonzero":
                return True, "指定した実根で係数の内積が正"
        if reason := r._nonzero_evidence(value) or r.product_evidence(value):
            if reason.startswith("distinct("):
                reason = "相異なる点の差"
            if reason == "非零定数" and value.free_symbols:
                reason = "分子は非零定数。分母の条件は元の式で検査"
            return True, reason
        if self.sign(value) in (-1, 1):
            return True, "正負の符号を確認"
        return None, "非零性を確認できない"

    def require_nonzero(self, expression, node, line, *, code="denominator", names=()):
        """Record the domain before a quotient or an angle can simplify."""
        r = self.run
        value = self.reduced(expression)
        divisor = _show(node)
        kind, failure = {
            "denominator": ("分母", "undefined_denominator"),
            "distinct": ("半直線の方向", "undefined_ray"),
            "nonzero_argument": ("偏角の引数", "undefined_argument"),
        }[code]
        label = f"{line}行目　{kind} {divisor}"
        valid, reason = self.nonzero(value)
        origin = "D" if code == "denominator" else "A"
        item = r.record(origin, f"{line}行目", divisor, expression)
        item.code, item.args = code, names or (divisor,)
        item.line = line
        item.reduced, item.reason = value, reason
        if valid is False:
            message = f"{label} が零のため式を定義できない（{reason}）"
            r.out.condition_refs[message] = (failure, item.args, line)
            self.proof["conditions"].append(message)
            raise Undefined(message)
        if valid is None:
            if r.exact:
                raise Unverified(f"{label} の非零性を確認できない")
            condition = f"追加条件　{label} ≠ 0（未確認）"
            r.out.pending.append(condition)
        else:
            condition = f"{label} ≠ 0（{reason}）"
            r.out.checks.append(condition)
        r.out.condition_refs[condition] = item
        self.proof["conditions"].append(condition)
        if valid is None and r.out.real_roots.keys() & value.free_symbols:
            if origin == "D":
                r.check_radical_product(value, kind="分母",
                    failure=f"{line}行目　分母の積が零。すべての分母を同時に非零にできない")
            else:
                r.check_radical_product(value,
                    failure=f"{line}行目　式の定義に必要な因子の積が零。すべてを同時に非零にできない")
        return value

    def divide(self, numerator, denominator, node, line):
        return numerator / self.require_nonzero(denominator, node, line)

    def area(self, part, points, line):
        r = self.run
        a, b, c = points
        value = r.reduce(r.cross(b-a, c-a)/2)
        if value == 0:
            return value
        names = tuple(self.points[x.args[0]].name for x in part.args)
        sign = self.sign(value)
        if len(set(names)) == 3:
            for row in r.out.orders:
                if row.source != "具体値" and set(names) <= set(row.points):
                    sign = 1 if follows(row.points, names) else -1
                    self.area_signs.update({value: sign, r.reduce(-value): -sign})
                    break
            if all(self.points[x.args[0]].op == "unit" for x in part.args):
                # A line meets a circle in at most two distinct points.
                pairs = ((a, b), (b, c), (c, a))
                if all(self.nonzero(r.reduce(x-y))[0] for x, y in pairs):
                    key = r.fingerprint(value)
                    if key is not None:
                        r.known.setdefault(key, "同一円上の相異なる三点は非共線")
        if part.op == "area_signed":
            return value
        if sign is None:
            raise Unverified(f"{line}行目　{_show(part)} の向きが未確認。"
                             "通常面積の絶対値を外せない")
        return sign*value

    def evaluate(self, node, line, *, norm_inputs=None):
        r = self.run
        stack = []
        for part in _postorder(node, evaluating=True):
            op, args = part.op, part.args
            if op == "imaginary":
                z = sp.I
            elif op in ("area", "area_signed"):
                z = self.area(part, stack[-3:], line)
                del stack[-3:]
            elif op == "name":
                # Evaluate a point when its expression is needed. In particular
                # a target divisor must not become a premise of an implication.
                name = args[0]
                z = self.values[name] if name in self.values else r.point(self.points[name])
            elif op == "int":
                z = sp.Integer(args[0])
                _bounded(z)
            elif op in ("+", "-", "*", "/"):
                b, a = stack.pop(), stack.pop()
                if op == "+":
                    z = a+b
                elif op == "-":
                    z = a-b
                    if r.out.real_roots and all(x.op == "name" and x.args[0] in self.points
                                                for x in args):
                        r.note_point_difference(self.points[args[0].args[0]],
                                                self.points[args[1].args[0]], z)
                elif op == "*":
                    z = a*b
                    if z != a and z != b:
                        r.nonzero_rules.setdefault(z, ("非零な数の積", (a, b)))
                else:
                    z = self.divide(a, b, args[1], line)
                    if z != a and z != b:
                        r.nonzero_rules.setdefault(z, ("非零な数の商", (a, b)))
            else:
                a = stack.pop()
                if op == "^":
                    _bounded(a, args[1])
                    z = a**args[1]
                    if z != a:
                        r.nonzero_rules.setdefault(z, ("非零な数の正整数乗", (a,)))
                elif op == "neg":
                    z = -a
                elif op == "pos":
                    z = a
                elif op == "conj":
                    z = r.bar(a)
                    if z != a:
                        r.nonzero_rules.setdefault(z, ("非零な数の共役", (a,)))
                elif op == "abs2":
                    z = r.reduce(r.norm(a))
                    self.norms[z] = r.reduce(a)
                    if norm_inputs is not None:
                        norm_inputs[id(part)] = self.norms[z]
                    if z != a:
                        r.nonzero_rules.setdefault(z, ("非零な数の絶対値の二乗", (a,)))
                elif op == "re":
                    z = (a+r.bar(a))/2
                elif op == "im":
                    z = (a-r.bar(a))/(2*sp.I)
                else:
                    raise ValueError("unknown expression node")
            if z.is_Rational or op in ("*", "/", "^", "abs2"):
                _bounded(z)
            stack.append(z)
        _bounded(stack[0])
        return stack[0]

    def comparison(self, relation, value):
        r = self.run
        value = self.reduced(value)
        _bounded(value)
        self.proof["reduced"] = str(r.pretty(value))
        if relation == "!=":
            valid, reason = self.nonzero(value)
            if valid is None:
                raise Unverified("全配置で非零とは確認できない")
            if valid:
                r.out.checks.append("非零性を確認　" + reason)
            return valid
        if r.reduce(value-r.bar(value)) != 0:
            raise Unverified("大小の比較に必要な実数性を確認できない")
        r.out.checks.append("共役との差が零なので実数")
        sign = self.sign(value)
        if sign is not None:
            if sign == 1:
                r.out.checks.append("厳密な符号判定で正")
            return sign == 1
        if value in self.norms:
            valid, reason = self.nonzero(self.norms[value])
            if valid:
                r.out.checks.append("非零な複素数の絶対値の二乗は正　" + reason)
                return True
            if valid is False:
                return False
        for norm in self.norms:
            offset = r.reduce(value - norm)
            if self.sign(offset) == 1:
                r.out.checks.append(f"絶対値の二乗 {norm} に正の値 {offset} を加えた式")
                return True
        raise Unverified("全配置で正とは確認できない")

    def define(self, step):
        if step.name in self.values:
            return
        value = self.reduced(self.evaluate(step.args[0], step.line))
        _bounded(value)
        self.values[step.name] = value
        self.proof["definitions"][step.name] = str(value)

    def check(self):
        r = self.run
        goal = self.goal.target
        if goal.op == "calculate":
            from .implication import prove_implication
            return prove_implication(self)
        relation, lhs, rhs, source = goal.args
        if relation == "=":
            left, right = source.split("=")
            equation = f"({left.strip()}) - ({right.strip()}) = 0"
        elif relation == "real":
            body = source[source.index("(")+1:-1]
            equation = f"({body}) - conj({body}) = 0"
        else:
            equation = source
        self.proof["equation"] = equation
        r.out.checks.append("判定式（目標）　" + equation)
        if self.goal.hypothesis is not None:
            from .implication import prove_implication
            return prove_implication(self)
        for step in self.goal.definitions:
            self.define(step)
        if relation in ("ordinary", "mod180", "mod360"):
            from .angles import prove_angles
            valid = prove_angles(self, relation, lhs, rhs, goal.line)
            self.proof["verified"] = valid
            return valid
        # Nonvanishing is independent of orientation, even on a line.
        if relation == "!=" and lhs.op == "area":
            lhs = Expr("area_signed", lhs.args)
        a = self.evaluate(lhs, goal.line)
        if relation in ("=", "real"):
            b = r.bar(a) if relation == "real" else self.evaluate(rhs, goal.line)
            valid = r.residual(equation.rsplit("=", 1)[0].strip(), a-b)
            _bounded(r.out.residuals[-1])
            self.proof["reduced"] = str(r.out.residuals[-1])
        else:
            valid = self.comparison(relation, a)
        self.proof["verified"] = valid
        r.out.checks.append("簡約結果　" + self.proof["reduced"])
        return valid


def coordinate_value(run, node):
    """Use the same guarded evaluator as prove, without testing a predicate."""
    formula = node.args[-1]
    ev = Evaluation(run, formula, node.args[:-1])
    try:
        for step in formula.definitions:
            ev.define(step)
        value = ev.reduced(ev.evaluate(formula.expression, formula.line), pretty=True)
        _bounded(value)
        return value
    except (RecursionError, OverflowError) as exc:
        raise Unverified(f"{formula.line}行目　点の式の計算上限を超える") from exc


def prove_expression(run, goal):
    try:
        return Evaluation(run, goal).check()
    except (RecursionError, OverflowError) as exc:
        raise Unverified("式の深さまたは数値が計算上限を超える") from exc
