# Run while `npm run dev` is running (needs Python Playwright).
from playwright.sync_api import sync_playwright

url, errors, outside = 'http://localhost:5173/', [], []
with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else (outside.append(r.request.url), r.abort()))
    page.goto(url)
    def click(name): page.get_by_role('button', name=name, exact=True).click()
    click('Add'); assert page.get_by_text('Count: 1').is_visible()
    click('Todo'); page.get_by_label('New task').fill('revise'); click('Add task')
    click('Quiz')
    for a in ['Carbon dioxide', 'Nucleus', 'Newton', 'Joule', 'H2O', '7']:
        click(a); click('Next')
    click('Dashboard'); assert page.get_by_text('Best score: 6').is_visible()
    click('Theme'); page.reload(); assert page.locator('#app div.dark').count() == 1
    click('Todo'); assert page.get_by_text('revise').is_visible()
    assert page.locator('nav button').first.evaluate('e => getComputedStyle(e).borderTopStyle') == 'solid'
assert not errors and not outside, (errors, outside)
print('DEV SERVER TEST PASSED')
