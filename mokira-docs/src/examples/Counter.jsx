import { useState } from 'mokira';

export default function Counter() {
  const [n, setN] = useState(0);
  return <div><p>Count: <b>{n}</b></p>
    <button className="btn" onClick={() => setN(v => v + 1)}>Add</button>
    <button className="btn alt" onClick={() => setN(0)}>Reset</button></div>;
}
