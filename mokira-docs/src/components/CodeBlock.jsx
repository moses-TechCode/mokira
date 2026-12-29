import { useState } from 'mokira';

const TOKENS = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][\w.]*|\b(?:import|from|export|default|const|let|function|return|if|else|new)\b|\b\d+\b)/;
const kind = t => /^\/[/*]/.test(t) ? 'tok-c' : /^['"`]/.test(t) ? 'tok-s' : /^\d/.test(t) ? 'tok-n' : 'tok-k';

export default function CodeBlock({ lang, text }) {
  const [status, setStatus] = useState('Copy');
  const plain = ['shell', 'bash', 'text'].includes(lang);
  const copy = () => Promise.resolve()
    .then(() => navigator.clipboard.writeText(text))
    .then(() => setStatus('Copied'), () => setStatus('Select and copy'));
  return <figure>
    <figcaption><span>{lang}</span><button onClick={copy} aria-live="polite">{status}</button></figcaption>
    <pre tabindex="0"><code>{plain ? text : text.split(TOKENS).map((p, i) => i % 2 ? <span key={i} className={kind(p)}>{p}</span> : p)}</code></pre>
  </figure>;
}
