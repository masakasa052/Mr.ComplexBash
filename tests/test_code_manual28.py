"""Run each complete example and verify the direction rules used in the guide."""
import re
import unittest
from pathlib import Path

from complexgeo.problem_text import solve_text


class ManualTests(unittest.TestCase):
    def test_reference_tables(self):
        docs = Path(__file__).resolve().parents[1] / "docs"
        manual = (docs / "CODE_MANUAL.md").read_text(encoding="utf-8")
        self.assertIn("](CODE_EXAMPLES.md)", manual)
        for line in manual.splitlines():
            # Inline references such as `assume` in prose are allowed.
            if re.search(r"`(?:prove|assume|calculate|let|draw|hide|unit|point) +[^`]+`", line):
                self.assertTrue(line.startswith("|") and line.endswith("|"), line)
        for block in manual.split("\n\n"):
            if block.startswith("|"):
                rows = block.splitlines()
                self.assertRegex(rows[1], r"^\| *-{3,} *\| *-{3,} *\|$")
                for row in rows:
                    self.assertEqual(row.count("|"), 3, row)

    def test_examples(self):
        text = (Path(__file__).resolve().parents[1] / "docs" / "CODE_EXAMPLES.md").read_text(encoding="utf-8")
        examples = re.findall(r"^(```|~~~)text\n(.*?)\n\1$", text, re.M | re.S)
        self.assertGreaterEqual(len(examples), 10)
        for _, source in examples:
            with self.subTest(source=source):
                goals = [line.split()[0] for line in source.splitlines()
                         if line.startswith(("prove ", "calculate "))]
                self.assertTrue(goals)
                report = solve_text(source, construction_mode="strict")
                results = ([row["result"] for row in report["results"]]
                           if "results" in report else [report])
                self.assertEqual(len(results), len(goals))
                for goal, result in zip(goals, results):
                    expected = "計算結果" if goal == "calculate" else "証明済み"
                    self.assertEqual(result["status"], expected)
                    self.assertFalse(result.get("pending"))

    def test_manual_limits(self):
        base = "unit A B C D\n"
        for line in ("calculate angle(ABC)", "calculate arg(A)", "prove angle(ABC) = 90",
                     "prove angle(ABC) = angle(CBA) mod 180", "calculate abs(A-B)",
                     "calculate sqrt(A)", "calculate area(A+B,B,C)"):
            with self.subTest(line=line):
                self.assertEqual(solve_text(base + line)["status"], "入力エラー")
        self.assertEqual(solve_text(base + "prove angle(BAC) = angle(BDC)")["status"], "判定不能")
        for initial in ("triangle A B C", "cyclic A B C D"):
            with self.subTest(initial=initial):
                source = initial + "\nunit E\nprove cyclic A B C E"
                self.assertEqual(solve_text(source)["status"], "入力エラー")

    def test_reversed_direction(self):
        for source in (
            "triangle A B C\nc = centered A B\nd = centered B A\n"
            "X Y = intersections c d left right\nZ = intersection d c right\nprove equal X Z",
            "triangle A B C\nO = circumcenter A B C\n"
            "P Q = intersections AO (ABC) backward forward\nprove equal P A",
        ):
            with self.subTest(source=source):
                self.assertEqual(solve_text(source, construction_mode="strict")["status"], "証明済み")
