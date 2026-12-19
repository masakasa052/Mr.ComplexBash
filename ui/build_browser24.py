"""Build a private, self-contained static directory. No publication step."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import shutil
import tarfile
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
# Only these assets and modules belong to this build. Do not walk the checkout.
UI = """index.html ai.html Mr.ComplexBash-AI.md style.css latinmodern.woff KaTeX-LICENSE.txt LatinModern-LICENSE.txt
        app.js locale.js icons.js katex.js math.js expression.js geometry.js tools.js help.js help_docs.js io.js""".split()
LESSONS = "lessons25.js"
SCRIPT = re.compile(r"""<script\s+src=["'](?:\./)?([a-z0-9_]+\.js)["']\s*>\s*</script>""")
ENGINE = """__init__ algebra angles area_product assumption_witness concurrency
            condition_groups conic16 engine existence expression_syntax expressions
            goal_proof guard_evidence implication methods model nonzero polynomial_certificate problem_text
            radical_run real_roots rotation60 similarity text_compile text_input
            triangles unit witness""".split()
CORE = "pyodide.js pyodide.asm.js pyodide.asm.wasm pyodide-lock.json python_stdlib.zip".split()
PYODIDE = "pyodide-0.28.3.tgz"
SYMPY = "sympy-1.14.0-py3-none-any.whl"
MPMATH = "mpmath-1.3.0-py3-none-any.whl"
PYPI = "https://files.pythonhosted.org/packages/"
SOURCES = {
    PYODIDE: ("https://registry.npmjs.org/pyodide/-/" + PYODIDE,
              "bc3accb122c2c5d840b26ce56b100a21ab94aea4fe387a5b5c072ec6a88b7a62"),
    SYMPY: (PYPI + "a2/09/77d55d46fd61b4a135c444fc97158ef34a095e5681d0a6c10b75bf356191/" + SYMPY,
            "e091cc3e99d2141a0ba2847328f5479b05d94a6635cb96148ccb3f34671bd8f5"),
    MPMATH: (PYPI + "43/e3/7d92a15f894aa0c9c4b49b8ee9ac9850d6e63b03c9c32c0367a13ae62209/" + MPMATH,
             "a0b2b9fe80bbcd81a6647ff13108738cfb482d481d826cc0e02f5b35e5c88d2c"),
    "Pyodide-LICENSE.txt": ("https://raw.githubusercontent.com/pyodide/pyodide/0.28.3/LICENSE",
                            "1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5"),
    "Python-LICENSE.txt": ("https://raw.githubusercontent.com/python/cpython/v3.13.2/LICENSE",
                           "78b12c3a81360b357002334f0e70ea0e92eebf7a9b358805c03c48484945f3bb"),
}


HELP_DOCUMENTS = ("CODE_MANUAL", "CODE_EXAMPLES", "LIMITATIONS", "FAQ")


def ai_document(ui):
    """Refresh the generated middle of the GitHub copy for both delivery modes."""
    source = (ui / "Mr.ComplexBash-AI.md").read_text(encoding="utf-8")
    docs = ui.parent / "docs"
    start = source.index("## 4　コードマニュアル")
    end = source.index("## 6　変換例", start)

    def sections(name, first, last):
        text = (docs / (name + ".md")).read_text(encoding="utf-8")
        part = text[text.index(first):text.index(last, text.index(first))]
        part = re.sub(r'^<a id="[^"]+"></a>\n\n?', '', part, flags=re.M)
        part = re.sub(r'^!\[.*?\]\(.*?\)\n\n?', '', part, flags=re.M)
        part = re.sub(r'\[([^\]]+)\]\([^)]*\.md[^)]*\)', r'\1', part)
        return re.sub(r'^(#{2,}) ', r'#\1 ', part.strip(), flags=re.M)

    manual = sections("CODE_MANUAL", "## 基本の書き方", '<a id="screen">')
    examples = sections("CODE_EXAMPLES", "## ", "[README に戻る]")
    return (source[:start] + "## 4　コードマニュアル\n\n"
            "表の各行は独立した書式例。問題に合わせて名前を置き換える。未掲載の命令を作らない。\n\n"
            + manual + "\n\n## 5　コード例集\n\n各例は単独で実行する。\n\n"
            + examples + "\n\n" + source[end:].rstrip() + "\n")


def bundled_help(docs):
    """Embed only the public help pages, shared by the local and static builds."""
    files = {name + suffix: (docs / (name + suffix + ".md")).read_text(encoding="utf-8")
             for name in HELP_DOCUMENTS for suffix in ("", "_EN")}
    files["branch-order.svg"] = (docs / "branch-order.svg").read_text(encoding="utf-8")
    # Never let Markdown, code samples or SVG terminate a script element.
    data = json.dumps(files, ensure_ascii=False).replace("<", r"\u003c")
    return f'<script id="helpDocuments" type="application/json">{data}</script>'


def page_template(ui):
    """Use the same lesson script, once and before any consumer, in both UIs."""
    html = (ui / "index.html").read_text(encoding="utf-8")
    if "<!-- bundled-help -->" in html:
        html = html.replace("<!-- bundled-help -->", bundled_help(ui.parent / "docs"))
    if not (ui / LESSONS).is_file():
        # A pre-integration checkout can still run the previous UI.
        if LESSONS in html or any("lessons25" in (ui / name).read_text(encoding="utf-8")
                                 for name in ("app.js", "io.js")):
            raise FileNotFoundError(ui / LESSONS)
        return html
    html = SCRIPT.sub(lambda tag: "" if tag[1] == LESSONS else tag[0], html)
    if LESSONS in html:
        raise ValueError(f'Use <script src="{LESSONS}"></script> to load the lessons')
    start, tag, rest = html.partition("<script")
    return start + f'<script src="{LESSONS}"></script>\n' + tag + rest


def dependencies(cache, offline):
    cache.mkdir(parents=True, exist_ok=True)
    for name, (url, digest) in SOURCES.items():
        path = cache / name
        if path.exists():
            data = path.read_bytes()
        elif offline:
            raise FileNotFoundError(f"Offline build needs {path}")
        else:
            print(f"Downloading {name}", flush=True)
            with urlopen(url, timeout=90) as response:
                data = response.read()
        if sha256(data).hexdigest() != digest:
            raise ValueError(f"SHA-256 mismatch for {path}. Check or replace this file.")
        if not path.exists():
            path.write_bytes(data)


def add(archive, name, data):
    # ZipInfo uses a fixed timestamp and never records local paths.
    archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)


def runtime(dest, cache):
    dest.mkdir()
    with tarfile.open(cache / PYODIDE, "r:gz") as archive:
        for name in CORE:
            (dest / name).write_bytes(archive.extractfile("package/" + name).read())
    for name in ("Pyodide-LICENSE.txt", "Python-LICENSE.txt"):
        shutil.copyfile(cache / name, dest / name)
    with ZipFile(dest / "algebra.zip", "w") as algebra:
        for filename, package in [(SYMPY, "sympy"), (MPMATH, "mpmath")]:
            with ZipFile(cache / filename) as wheel:
                for name in sorted(wheel.namelist()):
                    if name.startswith(package + "/") and name.endswith(".py") and "/tests/" not in name:
                        add(algebra, name, wheel.read(name))
                    if ".dist-info/" in name and name.endswith(("/LICENSE", "/AUTHORS")):
                        (dest / (package + "-" + Path(name).name + ".txt")).write_bytes(wheel.read(name))
                if package == "sympy":
                    (dest / "sympy-latex-LICENSE.txt").write_bytes(wheel.read("sympy/parsing/latex/LICENSE.txt"))
    with ZipFile(dest / "complexgeo.zip", "w") as engine:
        for name in ENGINE:
            path = f"complexgeo/{name}.py"
            add(engine, path, (ROOT / path).read_bytes())
        add(engine, "ui/__init__.py", b"")
        add(engine, "ui/worker.py", (ROOT / "ui/worker.py").read_bytes())


def linked_lessons(source):
    """Omit both language versions of the problem field from the output."""
    prefix = "globalThis.lessons25 = "
    raw = source.strip()
    if not raw.startswith(prefix):
        raise ValueError("Unexpected lesson format")
    records = json.loads(raw[len(prefix):].removesuffix(";"))
    if not records:
        raise ValueError("Missing lessons")
    for key, record in records.items():
        if not re.fullmatch(r"[0-9]{2}G[0-9]+[a-z]*", key):
            raise ValueError(f"Unexpected lesson key: {key}")
        year = "20" + key[:2]
        expected = f"https://www.imo-official.org/assets/documents/problems/{year}/IMO{year}SL.pdf#page="
        if not record["url"].startswith(expected) or not record["url"][len(expected):].isdigit():
            raise ValueError(f"Missing official problem link for {key}")
        # Only accept a complete original or an already stripped lesson. Never
        # pass an unreviewed field (e.g. a new translation) to a release.
        linked = record.get("linkOnly") is True
        if linked and set(record) == {"url", "linkOnly"}:
            continue  # Index-only source checkout, with no lesson text.
        fields = {"url", "ja", "en"} | ({"linkOnly"} if linked else set())
        if set(record) != fields:
            raise ValueError(f"Review lesson fields for {key}")
        for lang in ("ja", "en"):
            expected_fields = {"title", "python", "finish"} | (set() if linked else {"problem"})
            if set(record[lang]) != expected_fields:
                raise ValueError(f"Review lesson fields for {key}/{lang}")
            record[lang].pop("problem", None)
        record["linkOnly"] = True
    return prefix + json.dumps(records, ensure_ascii=False, indent=2) + ";\n"


def linked_help(text):
    """Keep developer credits, drop the development repository menu entry."""
    text, count = re.subn(r"(?m)^const projectURL49='[^']*'$", "const projectURL49=''", text)
    if count != 1:
        raise ValueError("Review the repository link in help.js")
    return text


def build(output, cache, *, offline=False, engine_only=False, links_only=False):
    output, cache = Path(output).resolve(), Path(cache).resolve()
    if output.exists():
        raise FileExistsError(f"Choose a new output directory: {output}")
    if cache.is_relative_to(output):
        raise ValueError("Keep the dependency cache outside the distribution")
    ui = ROOT / "ui"
    if not engine_only:
        html = page_template(ui)
        if ("browser24.js" not in html
                or "ComplexGeo24.run" not in (ui / "app.js").read_text(encoding="utf-8")):
            raise ValueError("UI24 adapter missing. Use --engine-only to test without the UI.")
    dependencies(cache, offline)
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as tmp:
        site = Path(tmp) / "site"
        site.mkdir()
        runtime(site / "runtime", cache)
        shutil.copyfile(ROOT / "LICENSE", site / "LICENSE.txt")
        for name in ("browser24.js", "worker24.js"):
            shutil.copyfile(ui / name, site / name)
        if engine_only:
            (site / "index.html").write_text(
                '<!doctype html><meta charset="utf-8"><title>Mr.ComplexBash</title>'
                '<script src="browser24.js"></script>ComplexGeo24.run (engine-only)',
                encoding="utf-8")
        else:
            for name in UI:
                if name == "index.html":
                    (site / name).write_text(html, encoding="utf-8")
                elif links_only and name == "help.js":
                    text = linked_help((ui / name).read_text(encoding="utf-8"))
                    (site / name).write_text(text, encoding="utf-8")
                else:
                    shutil.copyfile(ui / name, site / name)
            if 'id="helpDocuments"' in html:
                (site / "Mr.ComplexBash-AI.md").write_bytes(ai_document(ui).encode("utf-8"))
            if LESSONS in html:
                if links_only:
                    script = linked_lessons((ui / LESSONS).read_text(encoding="utf-8"))
                    (site / LESSONS).write_text(script, encoding="utf-8")
                else:
                    shutil.copyfile(ui / LESSONS, site / LESSONS)
        if links_only:
            for asset in site.iterdir():
                if asset.suffix in {".html", ".css", ".js", ".md", ".txt"}:
                    if re.search(r"masakasa052/(?!Mr[.]ComplexBash(?:\b|$))[a-z0-9_.-]",
                                 asset.read_text(encoding="utf-8"), re.I):
                        raise ValueError(f"Private repository reference in {asset.name}")
        entries = {f.relative_to(site).as_posix(): sha256(f.read_bytes()).hexdigest()
                   for f in sorted(site.rglob("*")) if f.is_file()}
        (site / "manifest.json").write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")
        site.rename(output)
    print(f"Built {output} ({len(entries)} files + manifest.json)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new directory for static files only")
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache/complexgeo24")
    parser.add_argument("--offline", action="store_true", help="require all pinned dependencies in cache")
    parser.add_argument("--engine-only", action="store_true", help="no UI, for pre-integration checks")
    parser.add_argument("--links-only", action="store_true", help="omit ISL lesson problem fields")
    args = parser.parse_args()
    build(args.output, args.cache, offline=args.offline, engine_only=args.engine_only, links_only=args.links_only)
