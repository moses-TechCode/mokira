## Events and forms
Use `onClick`, `onInput`, `onChange`, `onSubmit`, `onKeyDown` and other native events. The name after `on` is lowercased, so double click is `onDblClick`.
```jsx
const [name, setName] = useState('');
<form onSubmit={e => { e.preventDefault(); alert(name); }}>
  <input value={name} onInput={e => setName(e.target.value)} />
  <button>Save</button>
</form>
```
For checkboxes use `checked` with `onChange`.

