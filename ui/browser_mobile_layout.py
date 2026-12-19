"""Check real touch targets after picking vertices, expanding Proof or rotating."""
import argparse
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def check(page, width):
    tap = page.tap
    if width < 720:
        tap('#panes25 [data-pane="left"]')
    page.fill('#code', 'unit A B C')
    page.keyboard.press('Escape')
    # Keep the original touch positions. Opening the strip must not move the
    # drawing or put a button between the user and the next vertex.
    vertices = page.evaluate("""() => [...'BCA'].map(id => {
        const {x,y}=project(model.objects.get(id))
        return [x,y]
    })""")
    for x, y in vertices:
        page.touchscreen.tap(x, y)
    assert page.input_value('#code') == 'unit A B C'
    assert page.evaluate('chosen') == ['B', 'C', 'A']
    assert page.locator('#pickSteps button').evaluate_all("""buttons => buttons.every(button => {
        const r=button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })""")
    page.evaluate("$('askNames').value='no'")
    tap('#pickSteps [data-create="circumcenter"]')
    assert page.input_value('#code').endswith('D = circumcenter B C A')
    if width >= 720:
        tap('[data-tool="select"] + .arrow')
        tap('#menu [data-action="objectList"]')
        assert page.is_visible('#menu')
        page.set_viewport_size(dict(width=390, height=844))
        page.wait_for_selector('#menu', state='hidden')
        tap('[data-tool="select"] + .arrow')
        tap('#menu [data-action="objectList"]')
        rect = page.locator('#menu').bounding_box()
        assert 0 <= rect['x'] and rect['x'] + rect['width'] <= 390, rect
        assert 'D' in page.inner_text('#menu')
        return

    # The top of the circle used to be covered by the second-pick prompt.
    secant = ('unit A B C\nP = point 2\nO = point 0\nw = circle A B C\n'
              'X = intersection PO w forward\nl = line O P')
    page.fill('#code', secant)
    page.keyboard.press('Escape')
    tap('[data-tool="meet"]')
    for point in ([.25, 0], [0, -1]):
        xy = page.evaluate("p => {const {x,y}=project(mul(p,unitRadius));return [x,y]}", point)
        page.touchscreen.tap(*xy)
    tap('#pickSteps [data-branch="known"]')
    assert page.evaluate("selected==='X'") and page.input_value('#code') == secant

    page.fill('#code', 'unit A B C\nP = point 1/2')
    page.keyboard.press('Escape')
    for circle_first in (False, True):
        page.evaluate("activate('radical_axis')")
        if circle_first:
            tap('#pickSteps [data-axis-circle]')
        for point in ('BCAP' if circle_first else 'PBCA'):
            xy = page.evaluate("id => {const {x,y}=project(model.objects.get(id));return [x,y]}", point)
            page.touchscreen.tap(*xy)
        args = '(B C A) P' if circle_first else 'P (B C A)'
        assert page.input_value('#code').endswith('radical_axis ' + args), page.input_value('#code')
        assert not page.evaluate('model.warning')
        page.keyboard.press('Escape')
        page.keyboard.press('Control+z')

    page.fill('#code', 'unit A B C\nD = midpoint A B\nE = point (A+C)/2\nprove parallel DE BC')
    tap('#panes25 [data-pane="proof"]')
    tap('#wide-proof')
    assert page.locator('#proof.wide #proveHere').count() == 1
    # Hold only the first request so the stop button can be tapped even on a
    # fast solver. Retry then runs the actual calculation on the same page.
    page.evaluate("""() => {
        const original=requestReport
        requestReport=()=>{
            requestReport=original
            return new Promise(resolve=>job.controller.signal.addEventListener(
                'abort',()=>resolve(null),{once:true}))
        }
    }""")
    tap('#proveHere')
    tap('#proveHere[data-action=stop]')
    assert page.evaluate("!job && $('proveHere').dataset.action==='retry'")
    tap('#proveHere[data-action=retry]')
    page.wait_for_function('!job', timeout=60000)
    assert page.evaluate("$('result').classList.contains('good')"), page.inner_text('#result')
    tap('#wide-proof')
    assert page.locator('#panes25 #proveHere').count() == 1
    tap('#wide-proof')
    page.keyboard.press('Escape')
    assert page.locator('#panes25 #proveHere').count() == 1


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('--executable')
    args = parser.parse_args()
    if urlsplit(args.url).hostname not in {'127.0.0.1', 'localhost', '::1'}:
        parser.error('Use a loopback URL')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for lang, width, height in [('ja', 320, 568), ('en', 320, 568), ('ja', 390, 844),
                                    ('ja', 720, 460), ('en', 844, 390)]:
            page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
            errors = []
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.add_init_script(f"localStorage.setItem('complexgeo.desk.lang','{lang}')")
            page.set_default_timeout(6000)
            page.goto(args.url)
            page.wait_for_function('ready', timeout=60000)
            check(page, width)
            assert not errors, errors
            page.close()
            print(lang, width, height, 'mobile layout OK', flush=True)
        browser.close()
