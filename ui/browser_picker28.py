"""Year flyout on a local Python server or static build."""
import argparse
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def exercise(page, touch):
    trigger = page.locator("#example28")
    groups = page.locator("#groups28")
    panel = page.locator("#picker28")
    items = page.locator("#items28")
    key = page.keyboard.press

    def press(element):
        (element.tap if touch else element.click)()

    def year(number):
        row = groups.get_by_text(f"ISL {number}", exact=True)
        (row.tap if touch else row.hover)()
        page.wait_for_function("n=>$('items28').getAttribute('aria-label')==='ISL '+n", arg=number)

    def active(name):
        return page.evaluate("document.activeElement.id") == name

    def slot(number):
        return items.locator(f'[data-slot="{number}"]')

    def bounds():
        box = panel.bounding_box()
        assert box["x"] >= 0 and box["x"] + box["width"] <= page.viewport_size["width"]
        assert box["y"] >= 0 and box["y"] + box["height"] <= page.viewport_size["height"]
        assert items.bounding_box()["x"] > groups.bounding_box()["x"]
        assert page.evaluate("""()=>{
          const ids=['example28','problem','lang']
          return ids.every(id=>{
            const b=$(id),r=b.getBoundingClientRect()
            return !r.width||b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          }) && $('items28').scrollWidth<=$('items28').clientWidth
        }""")

    assert page.is_hidden("#intro25")
    press(trigger)
    assert not groups.locator('[data-slot="6"]').count()
    key("Escape")
    page.evaluate("code.value='unit A B C';changed()")
    press(trigger)
    assert trigger.get_attribute("aria-expanded") == "true"
    years = ((2023, 8), (2022, 8), (2021, 6), (2020, 7), (2019, 8), (2018, 5))
    assert groups.get_by_text("ISL ").all_text_contents() == [f"ISL {y}" for y, _ in years]
    for number, count in years:
        year(number)
        assert items.locator("[data-slot]").count() == count
        bounds()
    assert slot(54).count() == 0 and slot(55).count() == 1
    year(2019)
    assert slot(46).count() == 0 and slot(48).inner_text() != slot(49).inner_text()
    press(slot(48))
    assert page.is_visible("#lesson25") and panel.is_hidden()
    assert page.input_value("#example") == "48"
    press(trigger)
    assert slot(48).get_attribute("aria-checked") == "true"
    key("Escape")
    assert panel.is_hidden() and active("example28") and page.is_visible("#lesson25")

    # Reach the other direction using the keyboard without closing the reader.
    key("ArrowDown")
    key("ArrowRight")
    assert slot(48).evaluate("b=>b===document.activeElement")
    key("ArrowDown")
    key("Enter")
    assert page.input_value("#example") == "49" and active("work25")
    press(page.locator("#work25"))
    if page.is_visible("#panes25"):
        press(page.locator('#panes25 [data-pane="left"]'))
    draft = page.input_value("#code") + "\n# draft"
    page.fill("#code", draft)
    press(trigger)
    bounds()
    resume=groups.locator('[data-slot="6"]')
    assert resume.inner_text() in ("下書きに戻る","Resume draft")
    press(resume)
    assert page.input_value("#code")=="unit A B C"
    assert page.input_value("#example") == "6"
    press(trigger)
    year(2019)
    press(slot(49))
    assert page.input_value("#code") == draft
    press(trigger)
    (page.touchscreen.tap if touch else page.mouse.click)(page.viewport_size["width"] / 2, page.viewport_size["height"] - 8)
    assert panel.is_hidden()

    # Old persisted slots still have a path back from another example.
    page.evaluate("switchSample(2)")
    page.select_option("#example", "45")
    assert ("unsolved" if page.evaluate("english") else "未解決") in trigger.inner_text()
    page.select_option("#example", "41")
    assert trigger.inner_text().strip() == "ISL 2023 G5", trigger.inner_text()
    page.select_option("#example", "43")
    en = page.evaluate("english")
    extra = "requires further proof" if en else "別途論証が必要"
    assert extra in trigger.inner_text()
    for number, label in [(48, ""), (49, extra), (59, "△ indirect construction" if en else "△ 作図に工夫")]:
        page.select_option("#example", str(number))
        for text in [trigger.inner_text(), trigger.get_attribute("aria-label")]:
            assert (label in text if label else extra not in text), text
    page.select_option("#example", "41")
    press(trigger)
    key("Home")
    assert active("newDrawing")
    key("ArrowDown")
    key("ArrowRight")
    key("ArrowLeft")
    key("End")
    key("ArrowRight")
    assert slot(2).evaluate("b=>b===document.activeElement")
    key("Enter")
    assert page.input_value("#example") == "2"
    press(trigger)
    key("Tab")
    assert panel.is_hidden()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--executable")
    args = parser.parse_args()
    if urlsplit(args.url).hostname not in {"localhost", "127.0.0.1", "::1"}:
        parser.error("use a loopback URL")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for lang, width, height in [("ja", 1366, 768), ("en", 720, 550),
                                    ("ja", 320, 568), ("en", 390, 844)]:
            page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 720)
            page.set_default_timeout(4000)
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.add_init_script(f"localStorage.setItem('complexgeo.desk.lang','{lang}')")
            page.goto(args.url)
            page.wait_for_function("ready", timeout=60000)
            exercise(page, width < 720)
            assert not errors, errors
            print(lang, width, "year flyout, both G5 directions, keyboard and draft restore OK")
            page.close()
        browser.close()
