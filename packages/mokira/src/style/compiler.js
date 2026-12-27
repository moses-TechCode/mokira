import { existsSync, readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { createTheme } from './theme.js';
import { utilities, arbitrary } from './utilities.js';

const states = { first: ':first-child', last: ':last-child', odd: ':nth-child(odd)', even: ':nth-child(even)', checked: ':checked', hover: ':hover', focus: ':focus', 'focus-visible': ':focus-visible', active: ':active', disabled: ':disabled' };
const stateOrder = [...Object.keys(states), 'group-hover'];

const reset = `*,*::before,*::after{box-sizing:border-box}
body,h1,h2,h3,p{margin:0}body{font-family:system-ui,sans-serif;line-height:1.5}
img{max-width:100%;height:auto}button,input,select,textarea{font:inherit;color:inherit}
button{background-color:transparent;border:0;cursor:pointer}:focus-visible{outline:2px solid;outline-offset:2px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}`;

export function compile(classes, config = {}) {
  const style = config.style || {};
  const theme = createTheme(style.theme?.extend);
  const table = utilities(theme);
  const index = new Map([...table.keys()].map((k, i) => [k, i]));
  const screens = Object.keys(theme.screens).sort((a, b) => parseInt(theme.screens[a]) - parseInt(theme.screens[b]));
  const rules = [], used = new Set();

  for (const cls of [...new Set([...classes, ...(style.safelist || [])])].sort()) {
    const variants = cls.split(':'), base = variants.pop();
    const custom = table.has(base) ? null : arbitrary(base);
    const css = table.get(base) || custom?.css;
    if (!css) continue;
    let selector = '.' + escape(cls), screen = -1, dark = 0, state = -1, ok = true, hover = false;
    for (const v of variants) {
      if (screens.includes(v)) screen = screens.indexOf(v);
      else if (v === 'dark') dark = 1;
      else if (Object.hasOwn(states, v)) { selector += states[v]; state = Math.max(state, stateOrder.indexOf(v)); hover ||= v === 'hover'; }
      else if (v === 'group-hover') { selector = '.group:hover ' + selector; state = stateOrder.length; hover = true; }
      else ok = false;
    }
    if (!ok) continue;
    let rule = `${selector}{${css}}`;
    if (dark && style.darkMode !== 'media') rule = `${selector}:where(.dark,.dark *){${css}}`;
    if (hover) rule = `@media (hover:hover){${rule}}`;
    if (dark && style.darkMode === 'media') rule = `@media (prefers-color-scheme:dark){${rule}}`;
    if (screen >= 0) rule = `@media (min-width:${theme.screens[screens[screen]]}){${rule}}`;
    for (const [, name] of css.matchAll(/var\(--lite-([\w-]+)/g)) if (theme.colors[name]) used.add(name);
    rules.push({ rule, order: [screen, dark, state, index.get(base) ?? index.get(custom.like)] });
  }
  rules.sort((a, b) => a.order.map((v, i) => v - b.order[i]).find(d => d) || 0);
  const root = `:root{${[...used].sort().map(n => `--lite-${n}:${theme.colors[n]}`).join(';')}}`;
  return [style.reset === false ? '' : reset, root, ...rules.map(r => r.rule)].join('\n');
}

// Class names must not start with a bare digit in a selector.
const escape = cls => cls.replace(/[^\w-]/g, '\\$&').replace(/^\d/, d => `\\3${d} `);

export const extract = source => source.match(/(?:[\w\-:/.]|\[[^\]\s"'`]*\])+/g) || [];

export function scan(path) {
  if (!existsSync(path)) return [];
  return sources(path).flatMap(file => extract(readFileSync(file, 'utf8')));
}

export function sources(path) {
  if (!existsSync(path)) return [];
  const info = lstatSync(path);
  if (info.isDirectory()) {
    return readdirSync(path).sort()
      .filter(n => !['node_modules', 'dist', '.git', '.hg', '.svn'].includes(n))
      .flatMap(n => sources(join(path, n)));
  }
  return info.isFile() && /\.(html|jsx?|tsx?)$/.test(path) ? [path] : [];
}

// Looks only at literal class="..." / className="..." to avoid false alarms.
export function unknownClasses(paths, config = {}) {
  const theme = createTheme(config.style?.theme?.extend);
  const table = utilities(theme);
  const prefixes = new Set([...table.keys()].filter(k => k.includes('-')).map(k => k.split('-')[0]));
  const found = new Set();
  for (const file of paths.flatMap(sources)) {
    for (const [, , value] of readFileSync(file, 'utf8').matchAll(/\bclass(?:Name)?=(["'])(.*?)\1/g)) {
      for (const cls of value.split(/\s+/).filter(Boolean)) {
        const base = cls.split(':').pop();
        const looksUtility = cls.includes(':') || cls.includes('[') || prefixes.has(base.split('-')[0]);
        if (looksUtility && !compile([cls], { style: { ...config.style, safelist: [], reset: false } }).includes('.' + escape(cls))) found.add(cls);
      }
    }
  }
  return [...found].sort();
}

export function fullClasses(config = {}) {
  const theme = createTheme(config.style?.theme?.extend);
  return [...utilities(theme).keys()].flatMap(k => {
    const list = [k];
    if (/^(block|flex|grid|hidden|flex-row|flex-col|grid-cols-\d|col-span-\d)$/.test(k)) list.push(`sm:${k}`, `md:${k}`, `lg:${k}`);
    if (/^(bg|text)-/.test(k)) list.push(`hover:${k}`, `dark:${k}`);
    return list;
  });
}
