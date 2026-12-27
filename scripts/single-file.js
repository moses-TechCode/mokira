// Packs the offline build into one HTML file that opens without a server.
import { readFileSync, writeFileSync } from 'node:fs';

const dir = 'dist/app/';
const read = p => readFileSync(dir + p.replace(/^\.\//, ''), 'utf8');
let js = '';
const html = read('index.html')
  .replace(/<link rel="(manifest|icon)"[^>]*>/g, '')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, p) => `<style>${read(p)}</style>`)
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, p) => {
    js += read(p).replace(/<\/script/gi, '<\\/script');
    return '';
  })
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync('Mokira-Offline.html', html);
console.log(`Mokira-Offline.html ${html.length} B`);
