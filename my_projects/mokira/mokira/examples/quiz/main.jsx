import { useState } from 'mokira';
import { createRoot } from 'mokira/dom';
import 'mokira/css';
import data from './questions.json';

const card = 'w-full max-w-lg mx-auto p-6 rounded-xl shadow-lg bg-white dark:bg-slate-800';
const button = 'w-full p-4 text-left border rounded-lg transition';

function Quiz({ subject, onExit }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const list = data[subject], q = list[i];

  if (!q) return (
    <section className={card}>
      <h2 className="text-2xl font-bold">Score: {score}/{list.length}</h2>
      <button className={'mt-4 ' + button} onClick={onExit}>Choose another subject</button>
    </section>
  );

  const pick = option => { setPicked(option); if (option === q.answer) setScore(score + 1); };
  const tone = option => picked === null ? ''
    : option === q.answer ? 'bg-green-700 text-white'
    : option === picked ? 'bg-red-700 text-white' : 'opacity-50';

  return (
    <section className={card}>
      <progress className="w-full" aria-label="Progress" max={list.length} value={i + 1} />
      <h2 className="text-2xl font-bold mb-4">{q.q}</h2>
      <div className="flex flex-col gap-3">
        {q.options.map(o => <button key={o} className={`${button} ${tone(o)}`} disabled={picked !== null} onClick={() => pick(o)}>{o}</button>)}
      </div>
      {picked !== null && <div role="status" className="mt-4">
        <p>{picked === q.answer ? 'Correct!' : 'Not quite.'} {q.why}</p>
        <button className="mt-4 px-6 py-3 rounded-lg bg-blue-600 text-white" onClick={() => { setI(i + 1); setPicked(null); }}>Next</button>
      </div>}
    </section>
  );
}

function App() {
  const [dark, setDark] = useState(false);
  const [subject, setSubject] = useState(null);
  return (
    <div className={dark ? 'dark' : ''}>
      <main className="min-h-screen p-4 bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-white">
        <nav className="flex justify-between items-center mb-8 max-w-lg mx-auto">
          <button className="font-bold text-xl p-2" onClick={() => setSubject(null)}>Quiz Arena</button>
          <button className="p-2" onClick={() => setDark(!dark)}>{dark ? 'Light' : 'Dark'} mode</button>
        </nav>
        {subject
          ? <Quiz key={subject} subject={subject} onExit={() => setSubject(null)} />
          : <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.keys(data).map(s => <button key={s} className="p-8 rounded-xl shadow-md bg-white dark:bg-slate-800 text-xl font-semibold" onClick={() => setSubject(s)}>{s}</button>)}
            </div>}
      </main>
    </div>
  );
}

createRoot(document.getElementById('app')).render(<App />);
