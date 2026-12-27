# Packs both packages, then uses them from a clean temporary folder.
import os, pathlib, signal, subprocess, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parent.parent
work = pathlib.Path(tempfile.mkdtemp(prefix='lite e2e '))
def sh(cmd, cwd): return subprocess.run(cmd, cwd=cwd, shell=True, check=True, capture_output=True, text=True).stdout
for name in ('mokira', 'create-mokira'):
    sh(f'npm pack --pack-destination "{work}"', repo / 'packages' / name)
sh('npm exec --yes --package=./create-mokira-0.1.0.tgz -- create-mokira test-app --local mokira-0.1.0.tgz', work)
app = work / 'test-app'
sh('npm install', app)

def serve(script, port):
    proc = subprocess.Popen(f'npm run {script} -- --port {port}', cwd=app, shell=True, start_new_session=True, stdout=subprocess.DEVNULL)
    for _ in range(60):
        try: urllib.request.urlopen(f'http://localhost:{port}'); return proc
        except OSError: time.sleep(.5)
    raise SystemExit(f'{script} did not start')

def style(page, selector, prop):
    return page.locator(selector).first.evaluate(f'e => getComputedStyle(e).{prop}')

def check(page, port):
    page.goto(f'http://localhost:{port}')
    page.get_by_role('button', name='Count: 0').click()
    page.get_by_role('button', name='Count: 1').wait_for()
    assert style(page, 'button', 'backgroundColor') != 'rgba(0, 0, 0, 0)'

with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    server = serve('dev', 5311)
    check(page, 5311)
    home = app / 'src/pages/Home.jsx'
    home.write_text(home.read_text().replace('p-4 md:p-8', 'w-[250px] p-12'))
    page.wait_for_function("getComputedStyle(document.querySelector('section')).paddingTop === '48px'")
    assert style(page, 'section', 'width') == '250px'
    os.killpg(server.pid, signal.SIGTERM)
    out = sh('npm run build', app)
    print('\n'.join(l for l in out.splitlines() if 'dist/' in l))
    server = serve('preview', 5312)
    check(page, 5312)
    assert style(page, 'section', 'width') == '250px'
    os.killpg(server.pid, signal.SIGTERM)
    assert not errors, errors
print('E2E PASSED')
