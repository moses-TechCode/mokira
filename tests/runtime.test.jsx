// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { useState, useReducer, useEffect, useRef, createContext, useContext } from 'mokira';
import { createRoot, flush } from 'mokira/dom';
import { Router, Route, Link, useParams } from 'mokira/router';

const mount = v => { const el = document.createElement('div'); const root = createRoot(el); root.render(v); return { el, root }; };
const tick = () => new Promise(r => setTimeout(r, 5));

describe('runtime', () => {
  it('keeps separate state and batches updates', () => {
    let renders = 0;
    const C = () => { renders++; const [n, set] = useState(0); return <button onClick={() => { set(v => v + 1); set(v => v + 1); }}>{n}</button>; };
    const { el } = mount(<><C /><C /></>);
    el.querySelector('button').click(); flush();
    expect(el.textContent).toBe('20');
    expect(renders).toBe(3);
  });
  it('keeps keyed nodes and state when reordered', () => {
    const Item = ({ id }) => { const [first] = useState(id); return <li>{first}</li>; };
    const list = ids => <ul>{ids.map(i => <Item key={i} id={i} />)}</ul>;
    const { el, root } = mount(list([1, 2, 3]));
    const one = el.querySelector('li');
    root.render(list([3, 1]));
    expect(el.textContent).toBe('31');
    expect(el.querySelectorAll('li')[1]).toBe(one);
  });
  it('keeps a sibling when a condition toggles', () => {
    const view = on => <div>{on && <p />}<input /></div>;
    const { el, root } = mount(view(false));
    const input = el.querySelector('input');
    root.render(view(true));
    expect(el.querySelector('input')).toBe(input);
  });
  it('runs effects, cleanups and refs', async () => {
    const log = []; let ref;
    const C = ({ v }) => {
      ref = useRef(null);
      useEffect(() => { log.push('run' + v); return () => log.push('clean' + v); }, [v]);
      return <i ref={ref} />;
    };
    const { el, root } = mount(<C v={1} />);
    expect(ref.current).toBe(el.firstChild);
    await tick(); root.render(<C v={2} />); await tick(); root.unmount();
    expect(log).toEqual(['run1', 'clean1', 'run2', 'clean2']);
    expect(ref.current).toBe(null);
  });
  it('supports reducer and context updates', () => {
    const Ctx = createContext('x'); let add;
    const Show = () => <b>{useContext(Ctx)}</b>;
    const App = () => { const [n, d] = useReducer((s, a) => s + a, 0); add = d; return <Ctx.Provider value={n}><Show /></Ctx.Provider>; };
    const { el } = mount(<App />);
    add(5); flush();
    expect(el.textContent).toBe('5');
  });
  it('routes with parameters', () => {
    const Home = () => <Link to="/quiz/7">go</Link>;
    const Quiz = () => <p>quiz {useParams().id}</p>;
    const { el } = mount(<Router><Route path="/" component={Home} /><Route path="/quiz/:id" component={Quiz} /></Router>);
    el.querySelector('a').click(); flush();
    expect(el.textContent).toBe('quiz 7');
  });
});
