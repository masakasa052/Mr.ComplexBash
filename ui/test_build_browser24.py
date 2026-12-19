"""Reproducible staging and an explicit allowlist, without real downloads."""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import tarfile
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from ui import build_browser24 as build


class BundledHelp(unittest.TestCase):
    def test_both_languages_use_the_original_documents(self):
        html = build.page_template(build.ROOT / "ui")
        tag = '<script id="helpDocuments" type="application/json">'
        self.assertEqual(html.count(tag), 1)
        data = json.loads(html.split(tag)[1].split("</script>")[0])
        docs = build.ROOT / "docs"
        expected = {name + suffix: (docs / (name + suffix + ".md")).read_text(encoding="utf-8")
                    for name in ("CODE_MANUAL", "CODE_EXAMPLES", "LIMITATIONS", "FAQ")
                    for suffix in ("", "_EN")}
        expected["branch-order.svg"] = (docs / "branch-order.svg").read_text(encoding="utf-8")
        self.assertEqual(data, expected)
        self.assertIn("help_docs.js", build.UI)
        self.assertIn('<script src="help_docs.js"></script>', html)
        examples = re.compile(r"```text\n(.*?)\n```", re.DOTALL)
        programs = examples.findall(data["CODE_EXAMPLES"])
        self.assertTrue(programs)
        self.assertEqual(programs, examples.findall(data["CODE_EXAMPLES_EN"]))

    def test_ai_document_tracks_the_manual_and_examples(self):
        ui = build.ROOT / "ui"
        text = build.ai_document(ui)
        self.assertEqual(text, (ui / "Mr.ComplexBash-AI.md").read_text(encoding="utf-8"))
        self.assertNotIn("README", text)
        self.assertNotIn("branch-order.svg", text)
        self.assertNotIn("## 入力して実行する", text)
        self.assertIn("similarity_ratio_strict", text)
        examples = (ui.parent / "docs/CODE_EXAMPLES.md").read_text(encoding="utf-8")
        blocks = re.compile(r"^`{3}text\n(.*?)\n`{3}$", re.M | re.S)
        section = text.split("## 5　コード例集")[1].split("## 6　変換例")[0]
        self.assertTrue(blocks.findall(section))
        self.assertEqual(blocks.findall(examples), blocks.findall(section))

    def test_linked_lessons_are_safe_to_rebuild(self):
        raw = (build.ROOT / "ui" / build.LESSONS).read_text(encoding="utf-8")
        linked = build.linked_lessons(raw)
        self.assertEqual(build.linked_lessons(linked), linked)
        data = json.loads(linked.split("=", 1)[1].strip().removesuffix(";"))
        self.assertEqual(len(data), 42)
        for row in data.values():
            self.assertTrue(row["linkOnly"])
            if "ja" in row:
                for lang in ("ja", "en"):
                    self.assertEqual(set(row[lang]), {"title", "python", "finish"})
            else:
                self.assertEqual(set(row), {"url", "linkOnly"})
        for extra in ['"internal": "notes", ', '"problem": ["example"], ']:
            with self.assertRaises(ValueError):
                build.linked_lessons(linked.replace('"url":', extra + '"url":', 1))

    def test_windows_launchers_use_the_documented_environment(self):
        for name in ("start.cmd", "start_fast.cmd"):
            cmd = (build.ROOT / "ui" / name).read_text(encoding="ascii")
            self.assertIn('cd /d "%~dp0.."', cmd)
            self.assertIn(r'if exist ".venv\Scripts\python.exe"', cmd)
            self.assertIn(r'".venv\Scripts\python.exe" -m ui.server', cmd)
            self.assertIn("python -m ui.server", cmd)
            self.assertEqual(cmd.count("--open"), 2)
            self.assertEqual(cmd.count("--resident"), 2 if name == "start_fast.cmd" else 0)

    def test_help_cannot_end_the_script_element(self):
        sample = '</script><script>alert("example")</script>'
        with TemporaryDirectory() as root:
            docs = Path(root)
            for name in build.HELP_DOCUMENTS:
                for suffix in (".md", "_EN.md"):
                    (docs / (name + suffix)).write_text(sample)
            (docs / "branch-order.svg").write_text("<svg/>")
            script = build.bundled_help(docs)
        self.assertEqual(script.count("</script>"), 1)
        self.assertEqual(json.loads(script.split(">", 1)[1].split("<")[0])["FAQ"], sample)


class StaticBuild(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = self.root = Path(temp.name)
        (root / "LICENSE").write_text("test")
        self.output = root / "distribution"
        self.cache = root / "deps"
        self.cache.mkdir()
        with tarfile.open(self.cache / build.PYODIDE, "w:gz") as tgz:
            for name in (*build.CORE, "console.html"):
                info = tarfile.TarInfo("package/" + name)
                info.size = 1
                tgz.addfile(info, BytesIO(b"x"))
        for wheel, package in [(build.SYMPY, "sympy"), (build.MPMATH, "mpmath")]:
            with ZipFile(self.cache / wheel, "w") as f:
                for path in ("__init__.py", "tests/test_unused.py", "parsing/latex/LICENSE.txt"):
                    f.writestr(package + "/" + path, b"example")
                f.writestr(package + ".dist-info/LICENSE", b"example")
        for name in ("Pyodide-LICENSE.txt", "Python-LICENSE.txt"):
            (self.cache / name).write_text("test")
        sources = {f.name: ("https://example.invalid/" + f.name, sha256(f.read_bytes()).hexdigest())
                   for f in self.cache.iterdir()}
        self.assertEqual(set(sources), set(build.SOURCES))
        for mock in (patch.object(build, "SOURCES", sources), patch.object(build, "ROOT", root),
                     patch.object(build, "urlopen", side_effect=AssertionError("unexpected download"))):
            mock.start()
            self.addCleanup(mock.stop)

        (root / "ui").mkdir()
        (root / "complexgeo").mkdir()
        for name in (*build.UI, "browser24.js", "worker24.js", "worker.py", "server.py",
                     "browser24.py", "sample-secret.txt"):
            (root / "ui" / name).write_text("browser24.js ComplexGeo24.run")
        for name in (*build.ENGINE, "not_for_distribution"):
            (root / "complexgeo" / (name + ".py")).write_text("test")

    def test_private_repository_not_in_link_build(self):
        url = "https://github.com/masakasa052/private-example"
        help_file = self.root / "ui" / "help.js"
        help_file.write_text(f"const projectURL49='{url}'")
        build.build(self.output, self.cache, offline=True, links_only=True)
        self.assertEqual((self.output / "help.js").read_text(), "const projectURL49=''")
        self.assertIn(url, help_file.read_text())
        (self.root / "ui" / "icons.js").write_text(url)
        with self.assertRaisesRegex(ValueError, "Private repository"):
            build.build(self.root / "leak", self.cache, offline=True, links_only=True)
        self.assertFalse((self.root / "leak").exists())

    def test_offline_release_check(self):
        from ui.check_release import verify
        build.build(self.output, self.cache, offline=True)
        self.assertGreater(verify(self.output, self.cache), 0)
        extra = self.output / "draft.json"
        extra.write_bytes(b"draft")
        with self.assertRaisesRegex(ValueError, "manifest"):
            verify(self.output, self.cache)
        manifest = self.output / "manifest.json"
        entries = json.loads(manifest.read_text())
        entries[extra.name] = sha256(extra.read_bytes()).hexdigest()
        manifest.write_text(json.dumps(entries))
        with self.assertRaisesRegex(ValueError, "draft.json"):
            verify(self.output, self.cache)
        extra.unlink()
        del entries[extra.name]
        (self.output / "app.js").write_bytes(b"stale")
        entries["app.js"] = sha256(b"stale").hexdigest()
        manifest.write_text(json.dumps(entries))
        with self.assertRaisesRegex(ValueError, "app.js"):
            verify(self.output, self.cache)

    def test_only_distribution_files(self):
        build.build(self.output, self.cache, offline=True)
        listing = json.loads((self.output / "manifest.json").read_text())
        self.assertEqual({p for p in listing if "/" not in p},
                         {*build.UI, "browser24.js", "worker24.js", "LICENSE.txt"})
        for name, digest in listing.items():
            self.assertEqual(digest, sha256((self.output / name).read_bytes()).hexdigest())
        self.assertNotIn("runtime/console.html", listing)
        with ZipFile(self.output / "runtime/complexgeo.zip") as engine:
            self.assertEqual(set(engine.namelist()), {"ui/worker.py", "ui/__init__.py"} |
                             {"complexgeo/" + name + ".py" for name in build.ENGINE})
        with ZipFile(self.output / "runtime/algebra.zip") as algebra:
            self.assertEqual(set(algebra.namelist()), {"sympy/__init__.py", "mpmath/__init__.py"})

    def test_legacy_ui_is_never_published_as_static(self):
        (self.root / "ui/index.html").write_text("old UI")
        with self.assertRaises(ValueError):
            build.build(self.output, self.cache)
        build.build(self.output, self.cache, engine_only=True)
        self.assertFalse((self.output / "app.js").exists())
        with self.assertRaises(FileExistsError):
            build.build(self.output, self.cache, engine_only=True)

    def test_offline_and_integrity_fail_closed(self):
        f = self.cache / build.SYMPY
        f.write_bytes(b"corrupt")
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            build.build(self.output, self.cache)
        f.unlink()
        with self.assertRaises(FileNotFoundError):
            build.build(self.output, self.cache, offline=True)
        self.assertFalse(self.output.exists())
        with self.assertRaises(ValueError):
            build.build(self.output, self.output / "cache")
