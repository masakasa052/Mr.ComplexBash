"""Exercise the first-visit guide and both Help actions on a local build."""
import argparse
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def check(browser, url, en):
    page = browser.new_page(viewport={"width": 390, "height": 844} if en else
                            {"width": 1366, "height": 768}, has_touch=en)
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    if en:
        page.add_init_script("localStorage.setItem('complexgeo.desk.lang','en')")
    page.goto(url)
    page.wait_for_function("ready", timeout=60000)
    press = page.tap if en else page.click
    start = "#guideAction25"
    topic = "#refItems > [data-topic=start][open]"
    example = "Try the Simson line" if en else "シムソンの定理を試す"
    own = "Draw your own" if en else "自分で作図する"

    def help_action(label):
        press("#help")
        press('#menu [data-action="start"]')
        assert page.is_visible(topic)
        if label == own:
            expected = Path(__file__).with_name("Mr.ComplexBash-AI.md").read_text(encoding="utf-8")
            with page.expect_popup() as popup:
                press("#aiGuide")
            guide = popup.value
            guide.wait_for_function("!document.querySelector('#copy').disabled")
            assert guide.input_value("textarea") == expected
            assert guide.inner_text("#copy") == ("Copy all" if en else "全文をコピー")
            guide.evaluate("""Object.defineProperty(navigator, 'clipboard', {
                value: {writeText: async text => { window.copied = text }}
            })""")
            guide.click("#copy")
            assert guide.evaluate("window.copied") == expected
            guide.evaluate("() => { navigator.clipboard.writeText = async () => { throw Error() } }")
            guide.click("#copy")
            assert guide.locator("textarea").evaluate(
                "t => t.value.slice(t.selectionStart, t.selectionEnd)") == expected
            with guide.expect_download() as result:
                guide.click("a[download]")
            download = result.value
            assert download.suggested_filename == "Mr.ComplexBash-AI.txt"
            assert download.path().read_text(encoding="utf-8") == expected
            guide.close()
        welcome = page.inner_text(topic)
        if page.evaluate("sourceOnly25('19G1')"):
            assert ("Open the official PDF" if en else "「公式問題集」") in welcome
        else:
            assert ("written by AI" if en else "解説はAI-made") in welcome
        assert ("would be a bit much" if en else "これをMr.に解かせるのは無茶でしょう．") in welcome
        assert "calculate" in welcome
        assert ('Welcome to Mr.ComplexBash!' if en else 'Mr.ComplexBashへようこそ！') in welcome
        assert ('polynomial arithmetic' if en else 'Mr.も人間と同じで') in welcome
        assert ('37 of the 48' if en else '48題のうち37題') in welcome
        assert ('Click “Prove”' if en else '「証明する」を押すと') in welcome
        assert ('Code tab' if en else 'コードを書く（画面左）') in welcome
        assert ('not a measured' if en else '実測値ではありません') not in welcome
        assert page.locator('#aiGuide').evaluate('''a =>
            a.previousElementSibling.textContent.includes("AI") &&
            a.nextElementSibling.classList.contains("welcomeActions")''')
        order = page.locator('#refItems > [data-topic]').evaluate_all('xs=>xs.map(x=>x.dataset.topic)')
        assert order == ['start']
        assert page.is_hidden("#refSearch")
        assert page.evaluate("$('refItems').scrollWidth <= $('refItems').clientWidth + 1")
        page.locator(topic).get_by_role("button", name=label, exact=True).click()
        assert page.is_hidden("#reference")
        assert page.is_visible("#proof")

    press("#help")
    title = "Mr.’s Secret Profile" if en else "Mr.の秘密のプロフィール帳"
    assert page.inner_text('#menu [data-action="profile"]').strip() == title
    press('#menu [data-action="profile"]')
    profile = page.locator('#dialog .mascotProfile')
    assert page.inner_text('#helpTitle49') == title
    assert profile.locator('tr').count() == 10
    assert ("Chocolate cake" if en else "チョコレートケーキ") in profile.inner_text()
    assert profile.locator('svg').is_visible()
    assert profile.locator('math mi').all_text_contents() == ['i', 'i']
    assert 'Mr. ComplexBash' in profile.inner_text()
    profile.locator('img').evaluate('img=>img.decode()')
    assert profile.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    assert page.locator('#dialog').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    press('#dialog .end')
    assert page.is_hidden('#dialog')

    assert page.is_hidden("#intro25") and not page.input_value("#code").strip()
    assert page.inner_text(start) == example
    press(start)
    assert page.input_value("#code").endswith("prove collinear X Y Z")
    assert page.is_hidden(start) and "P" in page.inner_text("#guideText25")
    point = page.locator('#canvas [data-id="P"] .hit').bounding_box()
    x, y = [point[a] + point[b]/2 for a, b in [("x", "width"), ("y", "height")]]
    before = page.evaluate("model.objects.get('X')")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 40, y, steps=6)
    page.mouse.up()
    assert page.evaluate("model.objects.get('X')") != before
    press("#proveHere")
    page.wait_for_function("!job", timeout=120000)
    assert page.inner_text("#result") == ("Proved" if en else "証明済み")
    assert page.inner_text(start) == own
    press(start)
    assert not page.input_value("#code").strip()
    assert page.inner_text("#proveHere") in page.inner_text("#guideText25")
    assert ("Set goal" if en else "目標を設定") in page.inner_text("#guideText25")

    def edit(text):
        if en:
            press('#panes25 [data-pane="left"]')
        page.fill("#code", text)
        assert page.is_hidden("#guide25")

    original = "triangle A B C\nM = midpoint B C"
    edit(original)
    help_action(example)
    updated = page.input_value("#code") + "\n# edited"
    edit(updated)
    help_action(own)
    assert page.input_value("#code") == original
    help_action(example)
    assert page.input_value("#code") == updated and page.is_hidden("#guide25")
    page.reload()
    page.wait_for_function("ready", timeout=60000)
    assert page.input_value("#code") == updated and page.is_hidden("#guide25")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--executable")
    args = parser.parse_args()
    if urlsplit(args.url).hostname not in {"127.0.0.1", "localhost", "::1"}:
        parser.error("Use a loopback URL")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for english in (False, True):
            check(browser, args.url, english)
            print("First steps OK", "EN mobile" if english else "JA desktop", flush=True)
        browser.close()
