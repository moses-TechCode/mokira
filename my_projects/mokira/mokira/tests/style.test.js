import { describe, it, expect } from 'vitest';
import { compile, extract } from '../packages/mokira/src/style/compiler.js';

describe('LiteStyle', () => {
  it('escapes and stacks variants', () => {
    const css = compile(['md:hover:bg-blue-700', 'w-1/2']);
    expect(css).toContain('@media (min-width:768px){@media (hover:hover){.md\\:hover\\:bg-blue-700:hover{');
    expect(css).toContain('.w-1\\/2{width:50%}');
    expect(css).toContain('--lite-blue-700:');
  });
  it('orders and deduplicates', () => {
    const css = compile(['md:p-4', 'px-4', 'p-2', 'p-2', 'nope']);
    expect(css.indexOf('.p-2{')).toBeLessThan(css.indexOf('.px-4{'));
    expect(css.indexOf('.px-4{')).toBeLessThan(css.indexOf('md\\:p-4'));
    expect(css.match(/\.p-2\{/g)).toHaveLength(1);
    expect(css).not.toContain('nope');
  });
  it('supports both dark modes', () => {
    expect(compile(['dark:bg-black'])).toContain(':where(.dark,.dark *)');
    expect(compile(['dark:bg-black'], { style: { darkMode: 'media' } })).toContain('prefers-color-scheme:dark');
  });
  it('extends theme and safelists', () => {
    const style = { safelist: ['bg-primary'], theme: { extend: { colors: { primary: '#2563eb' }, spacing: { 18: '4.5rem' } } } };
    const css = compile(['p-18'], { style });
    expect(css).toContain('padding:4.5rem');
    expect(css).toContain('--lite-primary:#2563eb');
  });
  it('extracts class names from source', () => {
    expect(extract('<a className="w-1/2 hover:underline">')).toEqual(expect.arrayContaining(['w-1/2', 'hover:underline']));
  });
});

describe('LiteStyle arbitrary values and safety', () => {
  it('accepts valid values and rejects unsafe ones', () => {
    const css = compile(['w-[250px]', 'bg-[#123456]', 'p-[13px]', 'w-[1px;}body{]', 'w-[url(x)]', 'constructor:flex']);
    expect(css).toContain('width:250px');
    expect(css).toContain('background-color:#123456');
    expect(css).toContain('padding:13px');
    expect(css).not.toContain('url(');
    expect(css).not.toContain('}body{}');
    expect(css).not.toContain('constructor');
  });
  it('escapes leading digits and is deterministic', () => {
    expect(compile(['2xl:flex'])).toContain('.\\32 xl\\:flex');
    expect(compile(['w-[2px]', 'w-[1px]'])).toBe(compile(['w-[1px]', 'w-[2px]']));
  });
});
