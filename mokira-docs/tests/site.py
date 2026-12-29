# Run after: npm run build && node single-file.js  (needs Python Playwright)
import pathlib
from playwright.sync_api import sync_playwright
url = pathlib.Path('Mokira-Docs.html').resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch()
    for width in (1200, 360):
        g = b.new_page(viewport={'width': width, 'height': 800}); errors = []
        g.on('pageerror', lambda e: errors.append(str(e)))
        g.context.set_offline(True)
        def go(h=''):
            g.goto(url + h); g.wait_for_timeout(80)
            assert g.evaluate('document.documentElement.scrollWidth') <= width, ('overflow', width, h)
        go(); g.get_by_role('button', name='Add', exact=True).click(); g.get_by_text('Count: 1').wait_for()
        go('#/examples'); g.get_by_label('New task').fill('read'); g.get_by_role('button', name='Add task').click()
        g.get_by_role('button', name='Add item').click(); g.get_by_text('Items in cart: 1').wait_for()
        g.reload(); g.get_by_role('listitem').filter(has_text='read').wait_for()
        go('#/docs/introduction')
        for link in g.eval_on_selector_all('.side a', 'a => a.map(x => x.getAttribute("href"))'):
            go(link); assert g.locator('main h1').count() == 1
        g.keyboard.press('Control+k'); g.get_by_label('Search', exact=True).last.fill('context')
        g.keyboard.press('Enter'); g.wait_for_timeout(100); assert '#/docs/context' in g.url, g.url
        g.keyboard.press('Control+k'); g.keyboard.press('Escape'); assert g.locator('.dialog').count() == 0
        if width < 720:
            g.get_by_role('button', name='Menu').click(); assert g.locator('.side').is_visible()
            g.get_by_role('button', name='Menu').click()
        g.get_by_label('Theme').select_option('light'); g.reload(); g.wait_for_timeout(80)
        assert g.evaluate('document.documentElement.dataset.theme') == 'light'
        go('#/nope'); g.get_by_text('Page not found').wait_for()
        go(); g.screenshot(path=f'/tmp/home{width}.png')
        assert not errors, errors
        g.close()
print('SITE TESTS PASSED (desktop and 360px, offline, from file)')
