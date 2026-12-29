## Hooks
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

