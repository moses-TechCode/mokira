export const Fragment = Symbol.for('vision.fragment');
export const ELEMENT = Symbol.for('vision.element');

// Holes (null/boolean) and nested arrays keep their slot, so siblings keep their identity.
function child(c) {
  if (c == null || typeof c === 'boolean') return null;
  if (typeof c === 'string' || typeof c === 'number') return String(c);
  if (Array.isArray(c)) return element(Fragment, { children: c });
  if (c.$$typeof === ELEMENT) return c;
  throw new TypeError(`Mokira: invalid child of type "${typeof c}"`);
}
export const normalizeChildren = input => Array.isArray(input) ? input.map(child) : [child(input)];

function element(type, props, key) {
  if (typeof type !== 'string' && typeof type !== 'function' && type !== Fragment) {
    throw new TypeError(`Mokira: invalid element type "${String(type)}"`);
  }
  if ('children' in props) props.children = normalizeChildren(props.children);
  return { $$typeof: ELEMENT, type, props, key: key == null ? null : String(key) };
}

// Classic form: createElement(type, props, ...children)
export function createElement(type, config, ...children) {
  const { key, ...props } = config || {};
  if (children.length) props.children = children;
  return element(type, props, key);
}

// Automatic JSX form: children arrive inside props.
export function jsx(type, config, maybeKey) {
  const { key, ...props } = config || {};
  return element(type, props, maybeKey ?? key);
}
