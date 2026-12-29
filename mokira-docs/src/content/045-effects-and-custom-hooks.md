## Effects and custom hooks
Use `useEffect` for timers, listeners and other work outside rendering. Return a function to clean up.

```jsx
import { useState, useEffect } from 'mokira';

function useSeconds() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setS(v => v + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return s;
}
```

### Common mistakes
- Leaving out the dependency array makes the effect run after every render of that component.
- Using `setS(s + 1)` inside an interval reads an old value. Pass a function instead.
- Calling a hook inside a condition throws a hook order error.
