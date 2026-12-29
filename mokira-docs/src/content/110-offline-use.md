## Offline use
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

