import CodeBlock from '../components/CodeBlock';
import Counter from '../examples/Counter';
import counter from '../examples/Counter.jsx?raw';

const features = [
  ['JSX components', 'Split the screen into functions that take props.', 'components'],
  ['Hooks', 'Keep state and run effects inside components.', 'hooks'],
  ['Router', 'Match URLs to pages, with parameters.', 'router'],
  ['LiteStyle', 'Utility classes compiled to plain CSS.', 'litestyle'],
  ['Storage', 'Keep small pieces of state in localStorage.', 'offline-use'],
  ['Offline', 'Optional service worker for built apps.', 'offline-use']
];

export default function Home() {
  return <main id="content" className="wide">
    <section className="hero">
      <h1>Build small apps with <em>Mokira</em></h1>
      <p>An experimental JSX library with hooks, routing and built-in utility CSS.</p>
      <a className="btn" href="#/docs/setup">Get started</a>
      <a className="btn alt" href="#/docs/introduction">Read the docs</a>
      <a className="btn alt" href="#/examples">View examples</a>
      <CodeBlock lang="shell" text="npm create mokira@latest my-app" />
      <small>Not published to npm yet. See Get started for the local method.</small>
    </section>
    <div className="cards">{features.map(([t, d, id]) => <a key={t} href={`#/docs/${id}`}><strong>{t}</strong><span>{d}</span></a>)}</div>
    <h2>Try it</h2>
    <div className="split"><div className="demo"><Counter /></div><CodeBlock lang="jsx" text={counter} /></div>
  </main>;
}
