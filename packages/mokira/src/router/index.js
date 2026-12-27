import { createContext, createElement as h, useContext, useEffect, useState } from '../core/index.js';

const Ctx = createContext({ path: '/', params: {}, navigate() {} });

function match(pattern, path) {
  if (pattern === '*') return {};
  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = b[i];
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

export const Route = () => null;

export function Router({ children }) {
  const [path, setPath] = useState(() => location.pathname);
  useEffect(() => {
    const sync = () => setPath(location.pathname);
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, []);
  const navigate = to => { history.pushState(null, '', to); setPath(location.pathname); };
  let page = null, params = {};
  const routes = children.flatMap(c => c?.type === Route ? [c] : []);
  for (const { props } of routes) {
    const found = match(props.path, path);
    if (found) { params = found; page = h(props.component, { key: props.path }); break; }
  }
  const nav = children.filter(c => c && c.type !== Route);
  return h(Ctx.Provider, { value: { path, params, navigate } }, ...nav, page);
}

export const useNavigate = () => useContext(Ctx).navigate;
export const useParams = () => useContext(Ctx).params;
export const useLocation = () => ({ pathname: useContext(Ctx).path });

export function Link({ to, children }) {
  const navigate = useNavigate();
  const onClick = e => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to);
  };
  return h('a', { href: to, onClick }, ...children);
}
