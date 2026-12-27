const ALIASES = { className: 'class', htmlFor: 'for', tabIndex: 'tabindex' };
function dispatch(e) { return this.handlers[e.type]?.(e); }

export function setProps(node, next, prev = {}) {
  for (const name of new Set([...Object.keys(prev), ...Object.keys(next)])) {
    const value = next[name], old = prev[name];
    if (name === 'children' || name === 'ref') continue;
    if (name === 'innerHTML' || name === 'dangerouslySetInnerHTML') {
      throw new Error('Mokira: raw HTML insertion is not supported');
    }
    if (name === 'value' || name === 'checked') {
      const v = value ?? (name === 'value' ? '' : false);
      const same = name === 'value' ? node.value === String(v) : node.checked === v;
      if (!same && (value != null || old != null)) node[name] = v;
      continue;
    }
    if (value === old) continue;
    if (/^on[A-Z]/.test(name)) {
      const type = name.slice(2).toLowerCase();
      node.handlers ||= {};
      node.handlers[type] = value;
      if (value) node.addEventListener(type, dispatch);
      else node.removeEventListener(type, dispatch);
    } else if (name === 'style' && typeof value === 'object') {
      if (typeof old === 'string') node.removeAttribute('style');
      for (const k of Object.keys({ ...(typeof old === 'object' ? old : {}), ...value })) {
        if (k.startsWith('--')) node.style.setProperty(k, value?.[k] ?? '');
        else node.style[k] = value?.[k] ?? '';
      }
    } else {
      const attr = ALIASES[name] || name;
      const keep = attr.startsWith('aria-') || attr.startsWith('data-');
      if (value == null || (value === false && !keep)) node.removeAttribute(attr);
      else node.setAttribute(attr, value === true && !keep ? '' : String(value));
    }
  }
}
