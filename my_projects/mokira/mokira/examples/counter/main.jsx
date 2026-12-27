import { useState } from 'mokira';
import { createRoot } from 'mokira/dom';
import 'mokira/css';

function App() {
  const [dark, setDark] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div className={dark ? 'dark' : ''}>
      <main className="min-h-screen flex items-center justify-center p-4 bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-white">
        <section className="w-full max-w-sm p-8 rounded-xl shadow-lg bg-white dark:bg-slate-800 text-center">
          <h1 className="text-4xl font-bold text-blue-500">Count: {count}</h1>
          <button className="mt-6 px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition" onClick={() => setCount(count + 1)}>Add one</button>
          <button className="mt-4 w-full p-2" onClick={() => setDark(!dark)}>Switch theme</button>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('app')).render(<App />);
