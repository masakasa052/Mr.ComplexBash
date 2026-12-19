"""Check the public reading paths and problem references without network access."""
import json
from pathlib import Path
import re
import unittest
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
# Reader-facing documents and license notices reachable from the README.
PUBLIC = set("""
README.md README_EN.md DEVELOPMENT.md CHANGELOG.md CONTRIBUTING.md LICENSE
docs/CODE_MANUAL.md docs/CODE_EXAMPLES.md docs/branch-order.svg docs/LIMITATIONS.md
docs/CODE_MANUAL_EN.md docs/CODE_EXAMPLES_EN.md docs/LIMITATIONS_EN.md docs/FAQ_EN.md
docs/FAQ.md docs/PRIVACY.md docs/RESEARCH.md docs/SOURCES.md
ui/Mr.ComplexBash-AI.md ui/KaTeX-LICENSE.txt ui/LatinModern-LICENSE.txt
""".split())


class PublicDocsTests(unittest.TestCase):
    def test_reading_paths(self):
        pending = {"README.md"}
        seen = set()
        while pending:
            name = pending.pop()
            seen.add(name)
            path = ROOT / name
            self.assertTrue(path.is_file(), name)
            if path.suffix != ".md":
                continue
            for href in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
                link = urlsplit(href)
                if link.scheme in {"http", "https"}:
                    continue
                target = (path.parent / unquote(link.path)).resolve() if link.path else path
                rel = target.relative_to(ROOT).as_posix()
                self.assertIn(rel, PUBLIC, f"{name} links outside the release set: {href}")
                if link.fragment:
                    self.assertIn(f'id="{unquote(link.fragment)}"', target.read_text(encoding="utf-8"),
                                  f"{name}: {href}")
                if rel not in seen:
                    pending.add(rel)
        self.assertEqual(seen, PUBLIC)

    def test_shortlist_sources(self):
        script = (ROOT / "ui/lessons25.js").read_text(encoding="utf-8")
        lessons = json.loads(script.split("=", 1)[1].strip().removesuffix(";"))
        expected = set()
        for key, lesson in lessons.items():
            # Multiple lessons can cover different directions of the same problem.
            match = re.match(r"(\d\d)G(\d+)", key)
            self.assertIsNotNone(match, key)
            expected.add((2000 + int(match[1]), int(match[2]), lesson["url"]))

        sources = (ROOT / "docs/SOURCES.md").read_text(encoding="utf-8")
        listed = set()
        for row in sources.splitlines():
            if not re.match(r"^\| 20\d\d \|", row):
                continue
            year, numbers, pdf = (cell.strip() for cell in row.strip("|").split("|"))
            url = re.search(r"\[(\d+)ページ\]\(([^)]+)\)", pdf)
            self.assertIsNotNone(url, row)
            self.assertTrue(url[2].endswith("#page=" + url[1]), row)
            for item in numbers.split("、"):
                span = re.fullmatch(r"G(\d+)(?:[〜～]G(\d+))?", item.strip())
                self.assertIsNotNone(span, item)
                for n in range(int(span[1]), int(span[2] or span[1]) + 1):
                    listed.add((int(year), n, url[2]))
        self.assertEqual(listed, expected)
        self.assertIn(f"{len(expected)}題", sources)
        self.assertIn(f"{len(lessons)}件", sources)
