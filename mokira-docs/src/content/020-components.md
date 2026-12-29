## Components
A component is a function that takes props and returns JSX.
```jsx
function Card({ title, children }) {
  return <section className="p-4"><h2>{title}</h2>{children}</section>;
}
<Card title="Hi"><p>Body</p></Card>
```
- Fragments: `<>...</>`
- Conditions: `{open && <p>Open</p>}`
- Lists need a stable key: `{items.map(t => <li key={t.id}>{t.text}</li>)}`
- Use `className` and `style={{ color: 'red' }}`.

Root: `const root = createRoot(element)`, then `root.render(<App />)` or `root.unmount()`.

Without JSX: `import { createElement, Fragment } from 'mokira'`, then `createElement('h1', { className: 'p-4' }, 'Hello')`.

