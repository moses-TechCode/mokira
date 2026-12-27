import { Fragment, normalizeChildren, renderWithHooks } from '../core/index.js';
import { setProps } from './properties.js';

const SVG = 'http://www.w3.org/2000/svg';
const dirty = new Set(), layout = [], passive = [];
let queued = false, working = false;

function schedule(inst) {
  dirty.add(inst);
  if (!queued) { queued = true; queueMicrotask(flush); }
}

export function flush() {
  if (working) return;
  queued = false;
  run(passive);
  let rounds = 0;
  while (dirty.size) {
    if (++rounds > 50) { dirty.clear(); throw new Error('Mokira: too many re-renders'); }
    work(() => {
      for (const inst of [...dirty].sort((a, b) => a.depth - b.depth)) {
        if (!dirty.has(inst) || inst.dead) continue;
        renderComponent(inst);
        let host = inst.parent;
        while (!host.dom) host = host.parent;
        place(host);
      }
    });
  }
}

function work(fn) {
  working = true;
  try { fn(); } finally { working = false; }
  run(layout);
  if (passive.length) setTimeout(() => run(passive));
  if (dirty.size && !queued) { queued = true; queueMicrotask(flush); }
}
const run = list => { for (const job of list.splice(0)) job(); };

const nodes = inst => inst.dom ? [inst.dom] : inst.children.flatMap(c => c ? nodes(c) : []);

// Move only the nodes that are out of position, so focus is kept where possible.
function place(host) {
  host.children.flatMap(c => c ? nodes(c) : []).forEach((node, i) => {
    const at = host.dom.childNodes[i];
    if (at !== node) host.dom.insertBefore(node, at || null);
  });
}

function update(old, vnode, parent) {
  if (vnode === null) return null;
  const type = typeof vnode === 'string' ? '#text' : vnode.type;
  const inst = old || {
    type, parent, depth: parent.depth + 1, children: [], hooks: [], doc: parent.doc,
    ns: type === 'svg' ? SVG : parent.type === 'foreignObject' ? null : parent.ns,
    schedule() { schedule(this); }
  };
  const prev = inst.vnode;
  inst.vnode = vnode;
  if (type === '#text') {
    inst.dom ||= inst.doc.createTextNode(vnode);
    if (inst.dom.data !== vnode) inst.dom.data = vnode;
  } else if (typeof type === 'function') {
    renderComponent(inst);
  } else if (type === Fragment) {
    reconcile(inst, vnode.props.children || []);
  } else {
    inst.dom ||= inst.ns ? inst.doc.createElementNS(inst.ns, type) : inst.doc.createElement(type);
    reconcile(inst, vnode.props.children || []);
    place(inst);
    setProps(inst.dom, vnode.props, prev?.props);
    const ref = vnode.props.ref;
    if (ref !== prev?.props.ref) {
      setRef(prev?.props.ref, null);
      layout.push(() => setRef(ref, inst.dom));
    }
  }
  return inst;
}

const setRef = (ref, v) => { if (typeof ref === 'function') ref(v); else if (ref) ref.current = v; };

function renderComponent(inst) {
  dirty.delete(inst);
  const out = renderWithHooks(inst, inst.type, inst.vnode.props);
  reconcile(inst, normalizeChildren(out));
  for (const hook of inst.hooks) {
    if (!hook.pending) continue;
    hook.pending = false;
    (hook.kind === 'layout' ? layout : passive).push(() => {
      hook.cleanup?.();
      hook.cleanup = undefined;
      if (inst.dead) return;
      const result = hook.create();
      if (typeof result === 'function') hook.cleanup = result;
    });
  }
}

function reconcile(parent, vnodes) {
  const old = new Map();
  parent.children.forEach((c, i) => c && old.set(c.vnode.key != null ? 'k' + c.vnode.key : i, c));
  const seen = new Set();
  const next = vnodes.map((v, i) => {
    if (v === null) return null;
    let key = v.key != null ? 'k' + v.key : i;
    if (seen.has(key)) { console.warn(`Mokira: duplicate key "${v.key}"`); key = i; }
    seen.add(key);
    let match = old.get(key);
    const type = typeof v === 'string' ? '#text' : v.type;
    if (match && match.type === type) old.delete(key); else match = null;
    return update(match, v, parent);
  });
  old.forEach(remove);
  parent.children = next;
}

function remove(inst, detach = true) {
  inst.dead = true;
  dirty.delete(inst);
  for (const hook of inst.hooks) hook.cleanup?.();
  if (inst.dom) setRef(inst.vnode.props?.ref, null);
  const gone = detach && inst.dom;
  inst.children.forEach(c => c && remove(c, detach && !gone));
  if (gone) inst.dom.remove();
}

export function createRoot(container) {
  if (!container || container.nodeType !== 1) {
    throw new TypeError('Mokira: createRoot() needs a DOM element');
  }
  const root = { dom: container, children: [], depth: 0, doc: container.ownerDocument, ns: null };
  let first = true;
  return {
    render(vnode) {
      work(() => {
        reconcile(root, normalizeChildren(vnode));
        if (first) { container.replaceChildren(); first = false; }
        place(root);
      });
    },
    unmount() {
      run(passive);
      root.children.forEach(c => c && remove(c));
      root.children = [];
      container.replaceChildren();
    }
  };
}
