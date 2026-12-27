import { useState } from 'mokira';
import { createRoot } from 'mokira/dom';
import { useStorage } from 'mokira/storage';
import 'mokira/css';
import data from './questions.json';

const card = 'w-full max-w-lg mx-auto p-6 rounded-xl shadow-md bg-white dark:bg-slate-800';
const button = 'px-4 py-2 m-1 rounded-lg border';

function Counter() {
  const [n, setN] = useStorage('count', 0);
  return <section className={card}><h2 className="text-2xl font-bold">Count: {n}</h2>
    <button className={button} onClick={() => setN(n + 1)}>Add</button></section>;
}

function Todo() {
  const [items, setItems] = useStorage('todos', []);
  const [text, setText] = useState('');
  const add = e => {
    e.preventDefault();
    if (!text.trim()) return;
    setItems([...items, { id: Date.now(), text }]);
    setText('');
  };
  return <section className={card}>
    <form onSubmit={add}><input className="p-2 border rounded" aria-label="New task" value={text} onInput={e => setText(e.target.value)} /><button className={button}>Add task</button></form>
    <ul>{items.map(t => <li key={t.id}>{t.text} <button className={button} onClick={() => setItems(items.filter(x => x.id !== t.id))}>Delete</button></li>)}</ul>
  </section>;
}

function Quiz({ onResult }) {
  const all = Object.values(data).flat();
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const q = all[i];
  if (!q) return <section className={card}><h2 className="text-2xl font-bold">Score: {score}/{all.length}</h2>
    <button className={button} onClick={() => { setI(0); setScore(0); }}>Play again</button></section>;
  const next = () => {
    if (i + 1 === all.length) onResult(score);
    setI(i + 1); setPicked(null);
  };
  return <section className={card}><h2 className="text-xl font-bold">{q.q}</h2>
    {q.options.map(o => <button key={o} className={button} disabled={picked !== null}
      onClick={() => { setPicked(o); if (o === q.answer) setScore(score + 1); }}>{o}</button>)}
    {picked !== null && <div role="status"><p>{picked === q.answer ? 'Correct!' : `Answer: ${q.answer}.`} {q.why}</p>
      <button className={button} onClick={next}>Next</button></div>}
  </section>;
}

function Dashboard({ results }) {
  return <section className={card}><h2 className="text-2xl font-bold">Dashboard</h2>
    <p>Quizzes finished: {results.length}</p>
    <p>Best score: {results.length ? Math.max(...results) : 'none yet'}</p></section>;
}

function App() {
  const [dark, setDark] = useStorage('dark', false);
  const [results, setResults] = useStorage('results', []);
  const [tab, setTab] = useStorage('tab', 'Counter');
  return <div className={dark ? 'dark' : ''}>
    <main className="min-h-screen p-4 bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-white">
      <nav className="flex flex-wrap justify-center mb-4">
        {['Counter', 'Todo', 'Quiz', 'Dashboard'].map(t => <button key={t} className={button} onClick={() => setTab(t)}>{t}</button>)}
        <button className={button} onClick={() => setDark(!dark)}>Theme</button>
      </nav>
      {tab === 'Todo' ? <Todo /> : tab === 'Quiz' ? <Quiz onResult={s => setResults([...results, s])} />
        : tab === 'Dashboard' ? <Dashboard results={results} /> : <Counter />}
    </main>
  </div>;
}

createRoot(document.getElementById('app')).render(<App />);

const androidAssets = location.hostname === 'appassets.androidplatform.net';
if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator && !androidAssets) {
  navigator.serviceWorker.register('./sw.js').catch(console.warn);
}
