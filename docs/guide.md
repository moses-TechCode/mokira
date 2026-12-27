# Mokira Guide (experimental, 0.1.0)

A small UI library with JSX, hooks, routing and LiteStyle utility CSS.

**Contents:** Setup · Components · Events and forms · Hooks · Context · Router · LiteStyle · Configuration · Other APIs · Limitations

## 1. Setup
    npm create mokira@latest my-app
    cd my-app
    npm install
    npm run dev

**Not published yet**, so the first command does not work today. From the repository, with Node 18.3+:

    npm install
    mkdir -p ~/packs
    npm pack -w mokira -w create-mokira --pack-destination ~/packs
    cd ..
    npm exec --yes --package="$HOME/packs/create-mokira-0.1.0.tgz" -- create-mokira my-app --local ~/packs/mokira-0.1.0.tgz

`npm run build` writes to `dist/`, and `npm run preview` serves it. Add `-- --host` to reach the server from another device.

Mokira has its own renderer and hooks. It is not React, and LiteStyle is not Tailwind.

## 2. Components
A component is a function that takes props and returns JSX.
```jsx
function Card({ title, children }) {
  return <section className="p-4"><h2>{title}</h2>{children}</section>;
}
<Card title="Hi"><p>Body</p></Card>
```
- Fragments: `<>...</>`
- Conditions: `{open && <p>Open</p>}`
- Lists need a stable key: `{items.map(t => <li key={t.id}>{t.text}</li>)}`
- Use `className` and `style={{ color: 'red' }}`.

Root: `const root = createRoot(element)`, then `root.render(<App />)` or `root.unmount()`.

Without JSX: `import { createElement, Fragment } from 'mokira'`, then `createElement('h1', { className: 'p-4' }, 'Hello')`.

## 3. Events and forms
Use `onClick`, `onInput`, `onChange`, `onSubmit`, `onKeyDown` and other native events. The name after `on` is lowercased, so double click is `onDblClick`.
```jsx
const [name, setName] = useState('');
<form onSubmit={e => { e.preventDefault(); alert(name); }}>
  <input value={name} onInput={e => setName(e.target.value)} />
  <button>Save</button>
</form>
```
For checkboxes use `checked` with `onChange`.

## 4. Hooks
Import from `mokira`. Call hooks only at the top of a component, never inside conditions or loops.
```js
import { useState, useReducer, useEffect, useLayoutEffect, useRef,
         useMemo, useCallback, useId } from 'mokira';
```
| Hook | Use | Example |
|---|---|---|
| useState | Store a value | `const [n, setN] = useState(0); setN(v => v + 1);` |
| useReducer | Update through actions | `const [n, send] = useReducer((s, a) => s + a, 0); send(5);` |
| useEffect | Work after rendering | `useEffect(() => { const t = setInterval(tick, 1000); return () => clearInterval(t); }, []);` |
| useLayoutEffect | Work right after DOM changes | `useLayoutEffect(() => measure(), []);` |
| useRef | Hold a value or DOM node | `const r = useRef(null); <input ref={r} />; r.current.focus();` |
| useMemo | Cache a calculation | `const total = useMemo(() => sum(list), [list]);` |
| useCallback | Keep a function stable | `const save = useCallback(() => store(id), [id]);` |
| useId | Unique ID | `const id = useId(); <label htmlFor={id}>Name</label>` |

Replace arrays and objects instead of changing them: `setItems([...items, item])`.

A custom hook is a function that uses hooks:
```js
function useToggle(start = false) {
  const [on, setOn] = useState(start);
  return [on, () => setOn(v => !v)];
}
```

## 5. Context
Share values without passing props down.
```jsx
import { createContext, useContext } from 'mokira';
const Theme = createContext('light');

const Label = () => <p>{useContext(Theme)}</p>;
<Theme.Provider value="dark"><Label /></Theme.Provider>
```

## 6. Router
```jsx
import { Router, Route, Link, useNavigate, useParams, useLocation } from 'mokira/router';

const Home = () => <Link to="/quiz/7">Start</Link>;
function Quiz() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return <button onClick={() => navigate('/')}>Quiz {id} at {pathname}</button>;
}
const NotFound = () => <p>Not found</p>;

<Router>
  <Route path="/" component={Home} />
  <Route path="/quiz/:id" component={Quiz} />
  <Route path="*" component={NotFound} />
</Router>
```
The first match wins, so put `*` last. `Route` must be a direct child of `Router`. Your host must serve `index.html` for unknown paths.

## 7. LiteStyle
`import 'mokira/css';` gives you these classes.

| Group | Classes |
|---|---|
| Display | block, inline, inline-block, flex, inline-flex, grid, contents, hidden |
| Flex | flex-row, flex-col, flex-wrap, flex-1, items-{start,center,end,stretch}, justify-{start,center,end,between,around} |
| Grid | grid-cols-{1-4}, col-span-{1,2} |
| Spacing | p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, gap, each with -{0,1,2,3,4,6,8,12,16}; margins also -auto |
| Size | w-{full,auto,1/2}, h-{full,auto,screen}, min-h-screen, max-w-{sm,md,lg} |
| Text | text-{xs,sm,base,lg,xl,2xl,4xl}, text-{left,center,right}, font-{normal,medium,semibold,bold,sans}, leading-normal, tracking-wide |
| Borders | border, border-0, border-2, border-solid, rounded, rounded-{md,lg,xl,full} |
| Color | text-, bg-, border-, ring- followed by a color |
| Effects | shadow, shadow-{sm,md,lg}, opacity-{0,50,100}, ring-2 |
| Position | static, relative, absolute, fixed, sticky, inset-0, top-0, right-0, bottom-0, left-0, z-{10,20,50} |
| Motion | scale-{95,100,105}, rotate-45, transition, transition-all, duration-{150,300}, ease-{in,out} |

**Colors:** white, black, transparent, and slate, gray, red, orange, yellow, green, emerald, teal, cyan, blue, indigo, purple, pink with shades 50, 100 to 900, and 950. Example: `bg-blue-600`.

**Variants**
- Screen (mobile first): `sm:` 640px, `md:` 768px, `lg:` 1024px, `xl:` 1280px, `2xl:` 1536px
- State: `hover:`, `focus:`, `focus-visible:`, `active:`, `disabled:`, `checked:`, `first:`, `last:`, `odd:`, `even:`, `group-hover:` (parent needs class `group`)
- Theme: `dark:`
- Combine them: `md:hover:bg-blue-700`

**Arbitrary values:** `w-[250px]`, `p-[13px]`, `bg-[#123456]`, `text-[18px]`. Only plain lengths, hex, rgb/hsl colors, z-index and opacity are accepted; `calc()` is not.

In an app, `mokira/css` contains only the classes found in `index.html` and `src/`, in development and production.

**Dynamic names** such as `bg-${color}-500` are not detected. Write full names: `{ red: 'bg-red-500' }[color]`.

**Dark mode:** put `className="dark"` on a parent, then use `dark:bg-slate-900`.

**Plain HTML:** copy `mokira/dist/style/lite.css` and add `<link rel="stylesheet" href="lite.css">`.

## 8. Configuration
All optional. Also accepts Vite settings such as `server` and `build`.
`lite.config.js`
```js
export default {
  style: {
    darkMode: 'class',   // or 'media' to follow the device setting
    reset: true,         // false removes the base reset
    safelist: ['bg-red-500'],
    theme: { extend: {
      colors: { primary: '#2563eb' },
      spacing: { 18: '4.5rem' },
      borderRadius: { card: '1.25rem' },
      fontFamily: { display: 'system-ui, sans-serif' },
      screens: { tablet: '900px' }
    } }
  }
};
```
Then use `bg-primary p-18 rounded-card font-display tablet:flex`.

## 9. Other APIs
- `flush()` from `mokira/dom` applies pending updates immediately, useful in tests.
- `compile(classes, config)`, `scan(path)` and `extract(text)` from `mokira/style` generate CSS in Node scripts.

## 10. Limitations
- No error boundaries, nested routes.
- No ready-made component classes such as `lite-btn`.
- `ref` works on DOM elements only.
- Do not pass untrusted text to `href` or `src`.
- Not yet tested in real browsers or Android WebView.

## 11. Offline use
**Needs internet:** only `npm install` (and downloading Android libraries). After that, dev server, tests and builds run locally.

**Run the offline app:** `npm run offline`, then open the printed `localhost` address.

**No install or server:** open `Mokira-Offline.html` in a browser. Rebuild it with `npm run build:single`. Opened this way it has no service worker (none is needed), and some Android browsers may not keep saved data for local files.

**Development:** `npm run dev` starts the full offline app at `http://localhost:5173`. It needs no internet, but the terminal must stay open.

**Saved state**
```js
import { useStorage } from 'mokira/storage';
const [todos, setTodos] = useStorage('todos', []); // kept in localStorage
```
Use it for small JSON data. It can be cleared by the user or browser. Mokira has no IndexedDB wrapper; use the browser API directly for large data.

**PWA (optional)**
1. `import liteOffline from 'mokira/pwa'`, add `liteOffline()` to Vite `plugins`, and set `base: './'`.
2. Put `manifest.webmanifest` and icons in `public/`.
3. Register `./sw.js` in production (see `examples/offline/main.jsx`).

Service workers need HTTPS or `localhost`. They do not work from `file://`, or over plain `http://192.168.x.x`. Visit once while connected to the server so files get cached. A new version takes over after all tabs close.

**Android:** see `android/MainActivity.kt` (untested). It uses WebViewAssetLoader and needs no internet permission.

**Not yet verified:** Android phones, WebView restarts, and disabling Wi-Fi or mobile data on a device.

