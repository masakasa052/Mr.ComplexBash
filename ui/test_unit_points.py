"""Targeted proof checks for free points declared with unit."""
import unittest

from complexgeo.text_input import InputError, parse_text
from ui.worker import compute


class UnitPoints(unittest.TestCase):
    def test_pascal(self):
        result = compute('unit A B C D E F\nG = meet AE BF\nH = meet BD CE\nI = meet CF AD\nprove collinear G H I')
        self.assertIn(result["status"], ("証明済み", "追加条件の下で証明済み"))

    def test_imaginary_unit_in_let(self):
        with self.assertRaisesRegex(InputError, "虚数単位"):
            parse_text("let i = 2")
        self.assertEqual(compute("let i2 = i*i\nprove i2 = -1")["status"], "証明済み")

    def test_single(self):
        result = compute("unit A\nprove abs2(A) = 1")
        self.assertEqual(result["status"], "証明済み")
        self.assertEqual(result["condition_groups"], [])
        self.assertNotIn("外接円", result["setup"])

    def test_pairs(self):
        for names in ("A B", "A B C D E F"):
            result = compute(f"unit {names}\nprove 1/(A-{names[-1]}) = 1/(A-{names[-1]})")
            self.assertEqual(result["status"], "証明済み")
            self.assertFalse(result["pending"])
            self.assertIn("互いに相異なる", result["assumptions"][0])

    def test_dependent(self):
        source = "unit A B\nC = point "
        goal = "\nprove 1/(C-A) = 1/(C-A)"
        self.assertTrue(compute(source + "1/(A*B)" + goal)["pending"])
        self.assertEqual(compute(source + "A" + goal)["status"], "構成不能")
        result = compute(source + "A^2/B\nprove equal_length A B A C")
        self.assertEqual(result["status"], "証明済み")

    def test_order(self):
        source = "unit A B C D\n"
        goal = "prove angle(BAC) = angle(BDC)"
        self.assertEqual(compute(source + goal)["status"], "判定不能")
        self.assertEqual(compute(source + "order A B C D\n" + goal)["status"], "証明済み")

    def test_multiple_unit_lines(self):
        rows = "unit A B\nM = midpoint A B\nunit C\nunit D"
        for mode in ("strict", "problem", "legacy"):
            for goal in ("prove cyclic A B C D", "prove 1/(A-D) = 1/(A-D)"):
                result = compute(dict(source=rows + "\n" + goal, construction_mode=mode))
                self.assertEqual(result["status"], "証明済み")
                self.assertEqual(result["assumptions"][0], "A, B, C, D は単位円上の自由点（互いに相異なる）")
                group = next(g for g in result["condition_groups"] if g["code"] == "distinct")
                self.assertEqual(group["lines"], [1, 3, 4])
        source = "unit A B C\nunit D\n"
        goal = "prove angle(BAC) = angle(BDC)"
        self.assertEqual(compute(source + goal)["status"], "判定不能")
        self.assertEqual(compute(source + "order A B C D\n" + goal)["status"], "証明済み")

    def test_unit_on_is_not_a_distinct_declaration(self):
        source = "unit A B C\nP on (ABC)\nunit D\n"
        for name in ("P", "A"):
            result = compute(source + f"prove 1/(D-{name}) = 1/(D-{name})")
            self.assertEqual(bool(result["pending"]), name == "P")
        with self.assertRaises(InputError):
            parse_text(source + "unit (APD)", require_goal=False)

    def test_unit_line_numbers(self):
        for rows, line in (("unit A\nunit B A", 2), ("unit A\nM = midpoint A B\nunit B", 2),
                           ("unit A B\nunit C\nunit (ABC)\nunit (ACB)", 4)):
            with self.subTest(rows=rows), self.assertRaises(InputError) as error:
                parse_text(rows, require_goal=False)
            self.assertEqual(error.exception.line, line)

    def test_invalid(self):
        for text in ("unit", "unit A A", "unit A\nunit A", "triangle A B C\nunit D",
                     "unit A B\norder A B", "point A\nunit A", "unit (ABC)"):
            with self.subTest(text=text), self.assertRaises(InputError):
                parse_text(text, require_goal=False)

    def test_existing_circles(self):
        for base in ("triangle A B C", "cyclic A B C D", "unit A B C", "unit A\nunit B C"):
            for ref in ("unit (ABC)", "w = circle A B C\nunit w"):
                result = compute(base + "\n" + ref + "\nprove abs2(B) = 1")
                self.assertEqual(result["status"], "証明済み")
                self.assertIn("指定", result["setup"])


class UnitVariables(unittest.TestCase):
    figure = "unitvar z\nA = point 1\nB = point z\nC = point conj(z)\n"

    def test_reflection(self):
        for mode in ("legacy", "problem", "strict"):
            result = compute(dict(source=self.figure + "prove equal_length A B A C", construction_mode=mode))
            self.assertEqual(result["status"], "証明済み")
            self.assertEqual(result["coordinates"], {"A": "1", "B": "z", "C": "1/z"})

    def test_no_distinctness(self):
        for source, diff in ((self.figure, "B-C"), (self.figure, "B-A"),
                             ("unitvar z\nunitvar w\n", "z-w"),
                             ("unit A B\nunitvar z\n", "A-z")):
            result = compute(source + f"prove 1/({diff}) = 1/({diff})")
            self.assertEqual(result["status"], "追加条件の下で証明済み")
            self.assertTrue(result["pending"])

    def test_expressions(self):
        for goal in ("prove abs2(z) = 1", "let u = conj(z)\nprove z*u = 1",
                     "prove arg(z) = arg(z)"):
            result = compute("unitvar z\n" + goal)
            self.assertEqual(result["status"], "証明済み")
            self.assertEqual(result["coordinates"], {})
        self.assertEqual(compute("unitvar z\ncalculate conj(z)")["calculation"], "1/z")

    def test_not_a_point(self):
        for text in ("unitvar", "unitvar z z", "unitvar z\npoint z",
                     "unitvar z\nunit z", "unitvar z\npoint P\nM = midpoint z P"):
            with self.subTest(text=text), self.assertRaises(InputError):
                parse_text(text, require_goal=False)


class Variables(unittest.TestCase):
    def test_conjugation(self):
        source = "var z\nrealvar t\nunitvar u\n"
        for mode in ("legacy", "strict", "problem"):
            result = compute(dict(source=source + "prove conj(z+t*u) = conj(z)+t/u", construction_mode=mode))
            self.assertEqual(result["status"], "証明済み")
            self.assertFalse(result["coordinates"])
        self.assertEqual(compute("var z\ncalculate conj(z)")["calculation_tex"], r"\overline{z}")
        self.assertEqual(compute("realvar t\ncalculate conj(t)")["calculation"], "t")

    def test_grouped_aliases(self):
        for alias, goal in (("unitvar", "abs2(z*w) = 1"), ("realvar", "conj(z+w) = z+w")):
            result = compute(f"{alias} z w\nprove {goal}")
            self.assertEqual(result["status"], "証明済み")
            self.assertFalse(result["coordinates"])

    def test_no_extra_conditions(self):
        for op in ("var", "realvar"):
            source = op + " z\n"
            self.assertTrue(compute(source + "prove 1/z = 1/z")["pending"])
            self.assertNotEqual(compute(source + "prove abs2(z) = 1")["status"], "証明済み")
        self.assertNotEqual(compute("var z\nprove real(z)")["status"], "証明済み")

    def test_geometry(self):
        source = "var z\nrealvar t\nA = point z\nB = point conj(z)\nP = point A+t*(B-A)\n"
        result = compute(source + "prove collinear A B P")
        self.assertEqual(result["status"], "証明済み")
        self.assertEqual(set(result["coordinates"]), {"A", "B", "P"})
        result = compute(dict(source=source, names=["B"]))
        self.assertEqual(result["latex"], {"B": r"\overline{z}"})

    def test_errors(self):
        for source in ("var", "realvar x x", "var z\nrealvar z", "realvar t\nunit t",
                       "var z\npoint P\nM = midpoint z P", "realvar t\norder A B t"):
            with self.subTest(source=source), self.assertRaises(InputError):
                parse_text(source, require_goal=False)
