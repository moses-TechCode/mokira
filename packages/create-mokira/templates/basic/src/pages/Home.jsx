import { useState } from 'mokira';
import Button from '../components/Button';

export default function Home() {
  const [count, setCount] = useState(0);
  return (
    <main className="min-h-screen grid place-items-center bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
      <section className="text-center p-4 md:p-8">
        <h1 className="text-4xl font-bold text-blue-500">Welcome to Mokira</h1>
        <Button onClick={() => setCount(value => value + 1)}>Count: {count}</Button>
      </section>
    </main>
  );
}
