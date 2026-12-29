import { useState } from 'mokira';
import { useStorage } from 'mokira/storage';

export default function Todo() {
  const [items, setItems] = useStorage('docs-todos', []);
  const [text, setText] = useState('');
  const add = e => {
    e.preventDefault();
    if (!text.trim()) return;
    setItems([...items, { id: Date.now(), text: text.trim() }]);
    setText('');
  };
  return <div>
    <form onSubmit={add}>
      <input aria-label="New task" value={text} onInput={e => setText(e.target.value)} />
      <button className="btn">Add task</button>
    </form>
    {items.length === 0 && <p>Nothing to do yet.</p>}
    <ul>{items.map(t => <li key={t.id}>{t.text} <button className="btn alt" onClick={() => setItems(items.filter(x => x.id !== t.id))}>Delete</button></li>)}</ul>
  </div>;
}
