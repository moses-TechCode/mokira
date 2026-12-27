import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { compile, fullClasses } from './compiler.js';

const css = compile(fullClasses());
const dir = new URL('../../dist/style/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('lite.css', dir), css);
console.log(`lite.css ${css.length} B, gzip ${gzipSync(css).length} B, brotli ${brotliCompressSync(css).length} B`);
