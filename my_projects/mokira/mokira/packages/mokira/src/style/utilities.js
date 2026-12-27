// Returns an ordered Map of class name -> CSS declarations.
export function utilities(theme) {
  const u = new Map();
  const add = (name, css) => u.set(name, css);
  const group = (prefix, prop, values) => {
    for (const [k, v] of Object.entries(values)) add(k ? `${prefix}-${k}` : prefix, `${prop}:${v}`);
  };
  for (const d of ['block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'contents']) add(d, `display:${d}`);
  add('hidden', 'display:none');
  group('', 'position', {});
  for (const p of ['static', 'relative', 'absolute', 'fixed', 'sticky']) add(p, `position:${p}`);
  add('flex-row', 'flex-direction:row'); add('flex-col', 'flex-direction:column');
  add('flex-wrap', 'flex-wrap:wrap'); add('flex-1', 'flex:1 1 0%');
  group('items', 'align-items', { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' });
  group('justify', 'justify-content', { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between', around: 'space-around' });
  for (const n of [1, 2, 3, 4]) add(`grid-cols-${n}`, `grid-template-columns:repeat(${n},minmax(0,1fr))`);
  for (const n of [1, 2]) add(`col-span-${n}`, `grid-column:span ${n}/span ${n}`);

  const sides = { '': [''], x: ['-left', '-right'], y: ['-top', '-bottom'], t: ['-top'], r: ['-right'], b: ['-bottom'], l: ['-left'] };
  for (const [letter, prop] of [['p', 'padding'], ['m', 'margin']]) {
    for (const [side, ends] of Object.entries(sides)) {
      const values = letter === 'm' ? { ...theme.spacing, auto: 'auto' } : theme.spacing;
      for (const [k, v] of Object.entries(values)) add(`${letter}${side}-${k}`, ends.map(e => `${prop}${e}:${v}`).join(';'));
    }
  }
  group('gap', 'gap', theme.spacing);
  group('w', 'width', { full: '100%', auto: 'auto', '1/2': '50%' });
  group('h', 'height', { full: '100%', auto: 'auto', screen: '100vh' });
  add('min-h-screen', 'min-height:100vh');
  group('max-w', 'max-width', { sm: '24rem', md: '28rem', lg: '32rem' });

  for (const [k, size, line] of [['xs', .75, 1], ['sm', .875, 1.25], ['base', 1, 1.5], ['lg', 1.125, 1.75], ['xl', 1.25, 1.75], ['2xl', 1.5, 2], ['4xl', 2.25, 2.5]]) {
    add(`text-${k}`, `font-size:${size}rem;line-height:${line}rem`);
  }
  group('font', 'font-weight', { normal: 400, medium: 500, semibold: 600, bold: 700 });
  group('font', 'font-family', theme.fonts);
  for (const a of ['left', 'center', 'right']) add(`text-${a}`, `text-align:${a}`);
  add('leading-normal', 'line-height:1.5'); add('tracking-wide', 'letter-spacing:.025em');

  add('border', 'border:1px solid'); add('border-0', 'border-width:0'); add('border-2', 'border:2px solid');
  add('border-solid', 'border-style:solid');
  group('rounded', 'border-radius', theme.radius);
  group('text', 'color', vars(theme));
  group('bg', 'background-color', vars(theme));
  group('border', 'border-color', vars(theme));
  group('ring', '--lite-ring', vars(theme));
  add('ring-2', 'box-shadow:0 0 0 2px var(--lite-ring,currentColor)');

  group('shadow', 'box-shadow', { sm: '0 1px 2px #0001', '': '0 1px 3px #0003', md: '0 4px 6px #0003', lg: '0 10px 15px #0003' });
  group('opacity', 'opacity', { 0: 0, 50: .5, 100: 1 });
  add('inset-0', 'top:0;right:0;bottom:0;left:0');
  for (const s of ['top', 'right', 'bottom', 'left']) add(`${s}-0`, `${s}:0`);
  group('z', 'z-index', { 10: 10, 20: 20, 50: 50 });
  group('scale', 'transform', { 95: 'scale(.95)', 100: 'scale(1)', 105: 'scale(1.05)' });
  add('rotate-45', 'transform:rotate(45deg)');
  add('transition', 'transition:color .15s,background-color .15s,border-color .15s,opacity .15s,transform .15s');
  add('transition-all', 'transition:all .15s');
  group('duration', 'transition-duration', { 150: '150ms', 300: '300ms' });
  group('ease', 'transition-timing-function', { in: 'ease-in', out: 'ease-out' });
  add('place-items-center', 'place-items:center');
  return u;
}
const vars = theme => Object.fromEntries(Object.keys(theme.colors).map(k => [k, `var(--lite-${k})`]));

const LENGTH = /^-?(\d+|\d*\.\d+)(px|rem|em|%|vh|vw|dvh|ch)$|^0$/;
const COLOR = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$|^(rgb|rgba|hsl|hsla)\([\d.,%_/]+\)$/i;
const sides = { '': [''], x: ['-left', '-right'], y: ['-top', '-bottom'], t: ['-top'], r: ['-right'], b: ['-bottom'], l: ['-left'] };
const lengths = { w: 'width', h: 'height', 'min-w': 'min-width', 'min-h': 'min-height', 'max-w': 'max-width', 'max-h': 'max-height', gap: 'gap', rounded: 'border-radius', top: 'top', right: 'right', bottom: 'bottom', left: 'left' };

// Values such as w-[250px]. Anything that fails validation produces no CSS.
export function arbitrary(name) {
  const m = /^([a-z-]+)-\[([^\]]+)\]$/.exec(name);
  if (!m) return null;
  const [, prefix, raw] = m, value = raw.replace(/_/g, ' ');
  const out = (css, like) => ({ css, like });
  if (COLOR.test(raw)) {
    const prop = { bg: 'background-color', text: 'color', border: 'border-color' }[prefix];
    return prop ? out(`${prop}:${value}`, `${prefix}-white`) : null;
  }
  const spacing = /^([pm])([xytrbl]?)$/.exec(prefix);
  if (spacing && LENGTH.test(raw)) {
    const prop = spacing[1] === 'p' ? 'padding' : 'margin';
    return out(sides[spacing[2]].map(e => `${prop}${e}:${value}`).join(';'), `${prefix}-4`);
  }
  if (Object.hasOwn(lengths, prefix) && LENGTH.test(raw)) {
    const like = { w: 'w-full', h: 'h-full', 'min-h': 'min-h-screen', 'max-w': 'max-w-sm', gap: 'gap-4', rounded: 'rounded' }[prefix] || 'inset-0';
    return out(`${lengths[prefix]}:${value}`, like);
  }
  if (prefix === 'text' && LENGTH.test(raw)) return out(`font-size:${value}`, 'text-base');
  if (prefix === 'z' && /^-?\d+$/.test(raw)) return out(`z-index:${raw}`, 'z-10');
  if (prefix === 'opacity' && /^(0|1|0?\.\d+)$/.test(raw)) return out(`opacity:${raw}`, 'opacity-50');
  return null;
}
