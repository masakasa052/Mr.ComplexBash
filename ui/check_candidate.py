"""Local checks for a links-only static release candidate. Requires Playwright."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

from ui.check_release import verify


def audit(root):
    for archive in (root / "runtime").glob("*.zip"):
        with ZipFile(archive) as z:
            for name in z.namelist():
                if name.lower().endswith((".pdf", ".zip", ".pptx", ".docx")):
                    raise ValueError(f"Review embedded file {archive.name}/{name}")
    for path in root.rglob("*"):
        if path.suffix.lower() == ".pdf":
            raise ValueError(f"Unexpected PDF {path}")
    for name in ("io.js", "lessons25.js"):
        text = (root / name).read_text(encoding="utf-8")
        if (any(".pdf" in line.lower() and "https://www.imo-official.org/" not in line
                for line in text.splitlines())
                or any(x in text.lower() for x in ("file://", "/workspace/", "c:\\users\\"))):
            raise ValueError(f"Local reference in {name}")


def exercise(browser, url):
    proof = "unit A B C\nM = midpoint B C\nprove equal_length B M M C"
    for lang in ("ja", "en"):
        page = browser.new_page(locale=lang)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script(f"localStorage.setItem('complexgeo.desk.lang','{lang}')")
        page.goto(url)
        page.wait_for_function("ready", timeout=60000)
        count = page.evaluate("""() => {
          const entries = Object.entries(lessons25)
          for (const [key,v] of entries) {
            index=lessonId(key)
            lesson25('problem')
            if (!v.linkOnly || !v.en || !v.ja || 'problem' in v.en || 'problem' in v.ja ||
                $('tabs25').hidden || $('tabs25').children.length!==3 ||
                $('pdf25').href !== v.url ||
                !$('paragraphs25').textContent.includes(english?'Open the official PDF':'上の「公式問題集」'))
              throw Error(key)
            const note=v[english?'en':'ja']
            for (const part of ['python','finish']) {
              $('tab25-'+part).click()
              if ($('tab25-'+part).getAttribute('aria-selected')!=='true' ||
                  !note[part]?.length || note[part].some((p,i)=>
                    $('paragraphs25').querySelectorAll('p')[i]?.textContent!==paragraph25(p).textContent) ||
                  !$('paragraphs25').textContent.includes(english?'Notes by Mr.ComplexBash':'解説　Mr.ComplexBash') ||
                  $('paragraphs25').textContent.includes(english?'Lesson unavailable':'解説を読み込めない'))
                throw Error(key+'/'+part)
            }
          }
          return entries.length
        }""")
        assert count == 42, count
        assert not errors, errors
        page.close()
    page = browser.new_page(locale="ja-JP")
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_function("ready", timeout=60000)
    for source, status in [(proof, "証明済み"), ("point A\nprove 1/A = 1/A", "追加条件の下で証明済み"),
                           ("prove 1/0 = 1/0", "構成不能"), (None, "AbortError"), (proof, "証明済み")]:
        if source is None:
            actual = page.evaluate("""async s => {
                const a=new AbortController()
                const j=ComplexGeo24.run('/prove',{source:s},{signal:a.signal})
                a.abort()
                return j.catch(e=>e.name)
            }""", proof)
        else:
            row = page.evaluate("s=>ComplexGeo24.run('/prove',{source:s,construction_mode:'problem'})", source)
            actual = row["results"][0]["result"]["status"] if row.get("results") else row["status"]
        assert actual == status, (actual, status)
    page.fill("#code", proof)
    with page.expect_download() as saved:
        page.evaluate("save()")
    page.fill("#code", "unit A B C")
    page.once("dialog", lambda dialog: dialog.accept())
    page.set_input_files("#load", dict(name="test.json", mimeType="application/json",
                                      buffer=saved.value.path().read_bytes()))
    page.wait_for_function("s=>code.value===s", arg=proof, timeout=5000)
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache/complexgeo24")
    parser.add_argument("--executable")
    args = parser.parse_args()
    verify(args.folder, args.cache, links_only=True)
    audit(args.folder)
    handler = partial(SimpleHTTPRequestHandler, directory=str(args.folder.resolve()))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(executable_path=args.executable)
            exercise(browser, f"http://127.0.0.1:{server.server_port}/")
            browser.close()
        finally:
            server.shutdown()
    print("Candidate checks passed")
