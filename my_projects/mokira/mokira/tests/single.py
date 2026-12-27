# Run after: npm run build:single
import pathlib, tempfile
from playwright.sync_api import sync_playwright

url, profile = pathlib.Path('Mokira-Offline.html').resolve().as_uri(), tempfile.mkdtemp()
errors, outside = [], []
def open_app(p):
    ctx = p.chromium.launch_persistent_context(profile)
    ctx.set_offline(True)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: None if r.url == url else outside.append(r.url))
    page.goto(url)
    return ctx, page

with sync_playwright() as p:
    ctx, page = open_app(p)
    page.get_by_role('button', name='Add', exact=True).click()
    assert page.get_by_text('Count: 1').is_visible()
    ctx.close()
    ctx, page = open_app(p)
    assert page.get_by_text('Count: 1').is_visible()
    ctx.close()
assert not errors and not outside, (errors, outside)
print('SINGLE FILE TEST PASSED')
