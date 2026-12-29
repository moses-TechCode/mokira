import CodeBlock from '../components/CodeBlock';
import Counter from '../examples/Counter';
import Todo from '../examples/Todo';
import Cart from '../examples/Cart';
import counter from '../examples/Counter.jsx?raw';
import todo from '../examples/Todo.jsx?raw';
import cart from '../examples/Cart.jsx?raw';

const list = [
  ['Counter', 'State and events.', Counter, counter],
  ['Todo list', 'Controlled input, keyed list and saved storage.', Todo, todo],
  ['Shared cart', 'Reducer and context.', Cart, cart]
];

export default function Examples() {
  return <main id="content" className="wide"><h1>Examples</h1>
    {list.map(([title, about, Demo, source]) => <section key={title}>
      <h2>{title}</h2><p>{about}</p>
      <div className="split"><div className="demo"><Demo /></div><CodeBlock lang="jsx" text={source} /></div>
    </section>)}
  </main>;
}
