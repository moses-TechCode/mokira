// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { createElement as h, Fragment } from 'mokira';
import { createRoot } from 'mokira/dom';

const render = vnode => {
  const el = document.createElement('div');
  createRoot(el).render(vnode);
  return el;
};

describe('elements', () => {
  it('creates elements and extracts keys', () => {
    const e = h('li', { key: 1 }, 'a');
    expect(e.key).toBe('1');
    expect(e.props).toEqual({ children: ['a'] });
  });
  it('normalizes children', () => {
    expect(h('p', null, ['a', [0, null, false, true]]).props.children).toMatchObject([{ props: { children: ['a', { props: { children: ['0', null, null, null] } }] } }]);
  });
  it('rejects invalid input', () => {
    expect(() => h(undefined)).toThrow('invalid element type');
    expect(() => h('p', null, {})).toThrow('invalid child');
  });
});

describe('rendering', () => {
  it('renders nested components and fragments', () => {
    const Name = ({ name }) => <b>{name}</b>;
    const App = () => <><Name name="x" /><Name name="y" /></>;
    expect(render(<App />).innerHTML).toBe('<b>x</b><b>y</b>');
  });
  it('sets attributes, styles and booleans', () => {
    const b = render(<button className="a" disabled style={{ color: 'red' }} aria-busy={false} />).firstChild;
    expect([b.className, b.disabled, b.style.color, b.getAttribute('aria-busy')]).toEqual(['a', true, 'red', 'false']);
  });
  it('treats strings as text, not HTML', () => {
    expect(render(<p>{'<img>'}</p>).querySelector('img')).toBeNull();
  });
  it('handles select value and SVG', () => {
    const el = render(<><select value="2"><option value="1" /><option value="2" /></select><svg><circle /></svg></>);
    expect(el.querySelector('select').value).toBe('2');
    expect(el.querySelector('circle').namespaceURI).toContain('svg');
  });
  it('keeps old content on error, supports unmount and many roots', () => {
    const a = document.createElement('div'), b = document.createElement('div');
    const ra = createRoot(a); ra.render('one'); createRoot(b).render('two');
    const Bad = () => { throw new Error('boom'); };
    expect(() => ra.render(<Bad />)).toThrow('boom');
    expect(a.textContent).toBe('one');
    ra.unmount();
    expect([a.textContent, b.textContent]).toEqual(['', 'two']);
  });
  it('rejects a bad container', () => {
    expect(() => createRoot(null)).toThrow('DOM element');
  });
});
