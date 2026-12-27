import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const files = dir => readdirSync(dir).flatMap(n => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : [p];
});

// Writes sw.js after a build, caching every built file.
export default function liteOffline() {
  let out;
  return {
    name: 'lite-offline', apply: 'build',
    configResolved(c) { out = join(c.root, c.build.outDir); },
    closeBundle() {
      const list = files(out).filter(f => !/sw\.js$|\.map$/.test(f)).sort();
      const hash = createHash('sha256');
      for (const f of list) hash.update(f).update(readFileSync(f));
      const assets = ['./', ...list.map(f => './' + relative(out, f).replace(/\\/g, '/'))];
      writeFileSync(join(out, 'sw.js'), `const PREFIX = 'lite-' + self.registration.scope + '-';
const CACHE = PREFIX + '${hash.digest('hex').slice(0, 10)}';
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))
).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true, ignoreVary: true })) ||
    fetch(e.request).catch(async () => (e.request.mode === 'navigate' && await c.match('./index.html')) || Response.error())
  ));
});
`);
    }
  };
}
