"""Exercise the same text adapter as the UI, without a server or external fixtures."""
import unittest

from complexgeo.problem_text import solve_text


class ProofSmokeTests(unittest.TestCase):
    def test_point_I_and_imaginary_unit_in_mixed_goals(self):
        report = solve_text("point I\ncalculate i^2\nprove I = i\nprove I+i-I = i")
        rows = report["results"]
        self.assertEqual([(r["line"], r["kind"]) for r in rows],
                         [(2, "calculate"), (3, "prove"), (4, "prove")])
        self.assertEqual(rows[0]["result"]["calculation"], "-1")
        self.assertEqual(rows[1]["result"]["status"], "判定不能")
        self.assertEqual(rows[2]["result"]["status"], "証明済み")

    def test_imaginary_unit_cannot_be_redefined(self):
        report = solve_text("unit A B C\nlet i = 2\ncalculate i")
        self.assertEqual((report["status"], report["line"]), ("入力エラー", 2))

    def test_cancellation_preserves_the_denominator_condition(self):
        goal = "X = point (A-B)/(A-B)\nprove X = 1"
        for setup, expected in [
            ("unit A B", "証明済み"),
            ("point A\npoint B", "追加条件の下で証明済み"),
            ("point A\nB = point A", "構成不能"),
        ]:
            with self.subTest(setup=setup):
                report = solve_text(setup + "\n" + goal, construction_mode="strict")
                self.assertEqual(report["status"], expected)
                self.assertEqual(bool(report["pending"]), expected != "証明済み")

    def test_pascal_requires_three_finite_intersections(self):
        source = ("unit A B C D E F\nG = meet AE BF\nH = meet BD CE\n"
                  "I = meet CF AD\nprove collinear G H I")
        for mode, kind, expected in [
            ("problem", "construction", "証明済み"),
            ("strict", "additional", "追加条件の下で証明済み"),
        ]:
            with self.subTest(mode=mode):
                report = solve_text(source, construction_mode=mode)
                self.assertEqual(report["status"], expected)
                lines = {n for g in report["condition_groups"]
                         if g["kind"] == kind and g["code"] == "nonparallel"
                         for n in g["lines"]}
                self.assertEqual(lines, {2, 3, 4})

    def test_incenter_order_is_not_silently_assumed(self):
        goal = ("I = incenter A B C\nX = foot I AB\nY = foot I BC\n"
                "prove abs2(I-X) = abs2(I-Y)")
        base = "unit A B C\n"
        implicit = solve_text(base + goal, construction_mode="strict")
        self.assertEqual(implicit["status"], "追加条件の下で証明済み")
        self.assertIn("cyclic_order", [g["code"] for g in implicit["condition_groups"]
                                       if g["kind"] == "additional"])
        explicit = solve_text(base + "order A B C\n" + goal, construction_mode="strict")
        self.assertEqual(explicit["status"], "証明済み")
        self.assertFalse(explicit["pending"])
