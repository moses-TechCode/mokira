import { useState, useEffect } from 'mokira';

const read = () => location.hash.replace(/^#\/?/, '').split('/');

export function useHashRoute() {
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const change = () => setParts(read());
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  return parts;
}
