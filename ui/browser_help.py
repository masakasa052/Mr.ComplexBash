"""Exercise the Help menu against a local Mr.ComplexBash build, with no external submissions."""
import argparse
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def check(browser, url, width, height, en):
    touch = width < 600
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch)
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    if en:
        page.add_init_script("localStorage.setItem('complexgeo.desk.lang','en')")
    page.add_init_script("""Object.defineProperty(navigator,'clipboard',{
        configurable:true,value:{writeText:async t=>{window.copied=t}}})""")
    page.goto(url)
    page.wait_for_function("ready", timeout=90000)
    press = page.tap if touch else page.click
    keys = page.keyboard

    def item(action):
        press("#help")
        assert page.get_attribute("#help", "aria-expanded") == "true"
        assert page.evaluate("""()=>{
          const r=menu.getBoundingClientRect()
          return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight
        }""")
        actions = page.locator('#menu [data-action]').evaluate_all('xs=>xs.map(x=>x.dataset.action)')
        linked = page.evaluate("Object.values(globalThis.lessons25 || {}).some(v=>v.linkOnly)")
        assert ("github" in actions) == (not linked)
        assert actions[:3] == ['start', 'manual', 'commands']
        assert 'results' not in actions and 'faq' not in actions
        assert actions.count('profile') == 1
        press(f'#menu [data-action="{action}"]')
        assert page.is_hidden("#menu")
        assert page.get_attribute("#help", "aria-expanded") == "false"

    if not touch:
        page.focus("#help")
        keys.press("ArrowDown")
        assert page.evaluate("document.activeElement.dataset.action") == "start"
        keys.press("ArrowDown")
        assert page.evaluate("document.activeElement.dataset.action") == "manual"
        keys.press("ArrowDown")
        keys.press("Enter")
        assert page.get_attribute("#reference", "data-view") == "commands"
        keys.press("Escape")
        page.focus("#help")
        keys.press("ArrowUp")
        assert page.evaluate("document.activeElement.dataset.action") == "about"
        keys.press("Escape")
        assert page.evaluate("document.activeElement.id") == "help"
        page.focus("#code")
        keys.press("F1")
        assert page.is_visible("#refCategory")
        keys.press("Escape")

    item("commands")
    assert page.inner_text("#refTitle") == ("Command list" if en else "命令一覧")
    assert page.locator("#refCategory option").count() == 10
    assert page.locator("#refItems h3").count() == 9
    assert page.evaluate("""()=>{
      const rows=[...$('refItems').querySelectorAll('button')]
      return rows.length===commandRows49().length && rows.every(row=>
        row.querySelector('span').textContent && row.querySelector('small').textContent &&
        row.querySelector('code').textContent===row.dataset.command &&
        row.scrollWidth<=row.clientWidth+1)
    }""")
    assert page.evaluate("""[$('reference'),$('refItems'),$('refFilters')]
        .every(x=>x.scrollWidth<=x.clientWidth+1)""")
    if en:
        assert not page.evaluate(r"/[ぁ-龥]/.test($('refItems').textContent)")
    page.select_option("#refCategory", "proofs")
    assert all(x.startswith("prove ") for x in page.locator("#refItems code").all_text_contents())
    page.fill("#refSearch", "cyclic")
    assert page.locator("#refItems code").all_text_contents() == ["prove cyclic A B C D"]
    page.select_option("#refCategory", "points")
    assert page.locator("#refItems code").all_text_contents() == ["unit A B C D"]
    page.fill("#refSearch", "unit_var")
    assert page.locator("#refItems code").all_text_contents() == ["var_unit u"]
    press("#refItems button")
    assert page.input_value("#code") == "var_unit u"
    assert page.is_visible("#code")
    initial = "unit_var u v\n# original name\nprove abs2(u) = 1"
    page.fill("#code", initial)
    item("commands")
    assert page.input_value("#refCategory") == ""
    page.fill("#refSearch", "zzNoResult")
    assert not page.locator("#refItems button").count()
    page.fill("#refSearch", "bisector_perp")
    assert "l = bisector_perp A B" in page.inner_text("#refItems")
    press("#reference .end")
    assert page.input_value("#code") == initial

    def fits():
        assert page.evaluate("""[$('reference'),$('refHelp'),$('refItems')]
            .every(x=>x.scrollWidth<=x.clientWidth+1)""")
        assert page.is_hidden("#refCategory")
        assert page.locator("#refHelp [aria-current=page]").count() == 1

    item("manual")
    fits()
    assert page.inner_text("#refTitle") == ("Code manual" if en else "コードマニュアル")
    expressions = page.locator("#refItems details").nth(1)
    assert expressions.locator("summary").inner_text() == ("Write complex expressions" if en else "複素数の式を書く")
    assert expressions.locator("h4").first.text_content().endswith("let" if en else "（let）")
    assert expressions.locator("td code").first.text_content() == "let u = (A+B)/2"
    press(".helpLead button:text-is('Intersections and tangency')" if en else
          ".helpLead button:text-is('交点と接点')")
    assert page.is_visible("#refItems img")
    page.locator("#refItems img").evaluate("img=>img.decode()")
    if not en:
        assert page.locator("#refItems strong math").count()
    fits()
    page.fill("#refSearch", "radicalaxis")
    assert page.locator("#refItems tr:visible td:first-child").count() == 2
    assert "radical_axis" in page.inner_text("#refItems")
    page.fill("#refSearch", "zzNoResult")
    assert page.is_visible("#refItems > p")
    assert not page.locator("#refItems details:visible").count()
    page.fill("#refSearch", "area(AMC)")
    press("#refItems td button:visible")
    assert page.inner_text("#refTitle") == ("Reading proof results" if en else "証明結果の読み方")
    assert page.inner_text("#refItems details[open] summary") == ("The sign of an area" if en else "面積の符号")
    page.fill("#refSearch", "one configuration" if en else "画面の図")
    assert page.is_visible(".helpLead") and page.is_hidden("#refItems > p")
    press("#refHelp button:text-is('Code examples')" if en else "#refHelp button:text-is('コード例集')")
    fits()
    assert page.locator("#refItems .program28").count() == 24
    sample = page.inner_text("#refItems details[open] code")
    assert "M = midpoint A B" in sample
    press("#refItems .program28 button:visible")
    assert page.evaluate("window.copied") == sample
    page.evaluate("window.copied=null")
    press("#reference .end")
    item("manual")
    press("#refHelp button:text-is('Reading proof results')" if en else "#refHelp button:text-is('証明結果の読み方')")
    fits()
    assert page.is_visible("#refItems table")
    press("#refHelp button:text-is('FAQ')" if en else "#refHelp button:text-is('よくある質問')")
    fits()
    page.fill("#refSearch", "assume")
    assert page.is_visible("#refItems details[open] code")
    press("#reference .end")
    assert page.input_value("#code") == initial

    with page.expect_popup() as popup:
        item("ai")
    guide = popup.value
    guide.wait_for_function("!document.querySelector('#copy').disabled")
    assert guide.inner_text("h1") == ("Generative AI manual (Japanese)" if en else "生成AI向けマニュアル")
    assert guide.url.endswith("ai.html#en" if en else "ai.html")
    guide.close()

    item("start")
    assert page.is_hidden("#refCategory")
    assert page.is_visible('[data-topic="start"][open]')
    assert page.is_hidden("#refSearch")
    assert page.locator("#refItems [data-topic]").count() == 1
    press("#refItems > .startAction")
    assert page.is_visible("#refCategory")
    press("#reference .end")
    for action in ("shortcuts", "about"):
        item(action)
        assert page.is_visible("#helpTitle49")
        if action == "shortcuts":
            assert "Ctrl+Enter" in page.inner_text("#info")
        else:
            assert page.inner_text("#helpTitle49") == ("Development credits" if en else "開発情報")
            developer = page.locator("#info dd").first
            assert developer.text_content().startswith(("masakasa052 (GitHub)" if en else "masakasa052（GitHub）"))
            assert ("Geometry was my weakest subject." if en else "元IMO代表。幾何が一番苦手だった。") in developer.inner_text()
            assert developer.locator("a").get_attribute("href") == "https://github.com/masakasa052"
            assert page.evaluate("dialog.scrollWidth <= dialog.clientWidth")
        press("#dialog .end")

    item("bug")
    assert not page.locator("#info a").count()
    assert not page.input_value("#feedbackCode49")
    press("#feedbackCopy49")
    assert not page.evaluate("window.copied")
    page.fill("#feedbackText49", "My report")
    page.select_option("#feedbackKind49", index=1)
    press("#feedbackCopy49")
    assert "My report" in page.evaluate("window.copied")
    assert "unit_var" not in page.evaluate("window.copied")
    page.fill("#feedbackExpected49", "Expected")
    press("#feedbackImport49")
    assert page.input_value("#feedbackCode49") == initial
    page.fill("#feedbackCode49", "edited example")
    press("#feedbackCopy49")
    assert "edited example" in page.evaluate("window.copied")
    assert "Expected" in page.evaluate("window.copied")
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined})")
    press("#feedbackCopy49")
    assert page.input_value("#feedbackManual49") == page.evaluate("window.copied")
    press("#dialog .end")
    item("feature")
    assert not page.locator("#feedbackCode49").count()
    page.fill("#feedbackText49", "My suggestion")
    press("#feedbackCopy49")
    text = page.input_value("#feedbackManual49")
    assert "My suggestion" in text and "edited example" not in text
    press("#dialog .end")
    item("manual")
    press("#refHelp button:text-is('Code examples')" if en else "#refHelp button:text-is('コード例集')")
    press("#refItems .program28 button:visible")
    assert page.evaluate("window.getSelection().toString()") == sample
    press("#reference .end")
    assert page.input_value("#code") == initial
    assert not errors, errors
    page.close()
    print("Help OK", width, "en" if en else "ja", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--executable")
    args = parser.parse_args()
    if urlsplit(args.url).hostname not in {"127.0.0.1", "localhost", "::1"}:
        parser.error("Use a loopback URL")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for case in ((1366, 768, False), (390, 844, True), (320, 568, False)):
            check(browser, args.url, *case)
        browser.close()
