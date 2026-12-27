# Run after: npm run build:offline  (needs Python Playwright)
import functools, http.server, tempfile, threading
from playwright.sync_api import sync_playwright

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory='dist/app')
handler.log_message = lambda *a: None
server = http.server.ThreadingHTTPServer(('127.0.0.1', 4555), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url, profile, errors, outside = 'http://localhost:4555/', tempfile.mkdtemp(), [], []

def open_app(p):
    ctx = p.chromium.launch_persistent_context(profile)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: None if r.url.startswith(url) else outside.append(r.url))
    return ctx, page

def click(page, name):
    page.get_by_role('button', name=name, exact=True).click()

with sync_playwright() as p:
    ctx, page = open_app(p)
    page.goto(url)
    page.evaluate('navigator.serviceWorker.ready.then(() => 1)')
    server.shutdown(); server.server_close()   # no server
    ctx.set_offline(True)                      # no network
    page.reload()
    click(page, 'Add')
    click(page, 'Todo'); page.get_by_label('New task').fill('revise'); click(page, 'Add task')
    click(page, 'Quiz')
    for answer in ['Carbon dioxide', 'Nucleus', 'Newton', 'Joule', 'H2O', '7']:
        click(page, answer); click(page, 'Next')
    click(page, 'Theme')
    ctx.close()                                # restart browser
    ctx, page = open_app(p)
    ctx.set_offline(True)
    page.goto(url)
    click(page, 'Dashboard'); assert page.get_by_text('Best score: 6').is_visible()
    click(page, 'Counter'); assert page.get_by_text('Count: 1').is_visible()
    click(page, 'Todo'); assert page.get_by_text('revise').is_visible()
    assert page.locator('#app > div > div.dark, #app div.dark').count() == 1
    ctx.close()
assert not errors and not outside, (errors, outside)
print('OFFLINE BROWSER TEST PASSED')
