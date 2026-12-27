import { jsx } from './element.js';

let inst = null, index = 0, ids = 0;

export function renderWithHooks(instance, fn, props) {
  inst = instance; index = 0;
  try {
    const out = fn(props);
    if (instance.rendered && index !== instance.hooks.length) throw new Error('Mokira: hook count changed between renders');
    instance.rendered = true;
    return out;
  } finally { inst = null; }
}

function slot(kind, init) {
  if (!inst) throw new Error('Mokira: hooks can only be called inside a component');
  const i = index++;
  if (!inst.hooks[i]) {
    if (inst.rendered) throw new Error('Mokira: hook order changed');
    inst.hooks[i] = { kind, ...init() };
  }
  if (inst.hooks[i].kind !== kind) throw new Error('Mokira: hook order changed');
  return inst.hooks[i];
}

export function useReducer(reducer, arg, init) {
  const owner = inst;
  const hook = slot('reducer', () => {
    const h = { value: init ? init(arg) : arg, queue: [] };
    h.dispatch = action => {
      if (owner.dead) return;
      h.queue.push(action);
      owner.schedule();
    };
    return h;
  });
  for (const action of hook.queue.splice(0)) hook.value = reducer(hook.value, action);
  return [hook.value, hook.dispatch];
}

const basic = (value, next) => typeof next === 'function' ? next(value) : next;
export const useState = initial =>
  useReducer(basic, initial, v => typeof v === 'function' ? v() : v);

const changed = (a, b) => !a || !b || a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]));

export function useMemo(create, deps) {
  const hook = slot('memo', () => ({}));
  if (changed(hook.deps, deps)) { hook.value = create(); hook.deps = deps; }
  return hook.value;
}
export const useCallback = (fn, deps) => useMemo(() => fn, deps);
export const useRef = initial => useMemo(() => ({ current: initial }), []);
export const useId = () => useMemo(() => `v${++ids}`, []);

function effect(kind, create, deps) {
  const hook = slot(kind, () => ({}));
  if (changed(hook.deps, deps)) { hook.create = create; hook.deps = deps; hook.pending = true; }
}
export const useEffect = (create, deps) => effect('effect', create, deps);
export const useLayoutEffect = (create, deps) => effect('layout', create, deps);

export function createContext(defaultValue) {
  const context = { defaultValue };
  context.Provider = props => jsx(Symbol.for('vision.fragment'), { children: props.children });
  context.Provider.context = context;
  return context;
}
export function useContext(context) {
  if (!inst) throw new Error('Mokira: hooks can only be called inside a component');
  for (let p = inst.parent; p; p = p.parent) {
    if (p.vnode?.type?.context === context) return p.vnode.props.value;
  }
  return context.defaultValue;
}
