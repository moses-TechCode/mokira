import { useState, useEffect, useRef, useMemo } from 'mokira';
import { docs } from '../content';
import { search } from '../utils/search';

function Mark({ text, query }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (at < 0) return <span>{text}</span>;
  return <span>{text.slice(0, at)}<mark>{text.slice(at, at + query.length)}</mark>{text.slice(at + query.length)}</span>;
}

export default function SearchDialog({ onClose }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const hits = useMemo(() => search(docs, query), [query]);
  useEffect(() => {
    const before = document.activeElement;
    input.current.focus();
    return () => before?.focus?.();
  }, []);
  const go = hit => { location.hash = `#/docs/${hit.page.id}/${hit.anchor}`; onClose(); };
  const key = e => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'Tab') { e.preventDefault(); input.current.focus(); }
    if (e.key === 'Enter' && hits[active]) { e.preventDefault(); go(hits[active]); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((active + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % (hits.length || 1));
    }
  };
  return <div className="backdrop" onClick={e => { if (e.target.className === 'backdrop') onClose(); }}>
    <div className="dialog" role="dialog" aria-modal="true" aria-label="Search documentation" onKeyDown={key}>
      <input ref={input} aria-label="Search" placeholder="Search the docs…" value={query} onInput={e => { setQuery(e.target.value); setActive(0); }} />
      {hits.map((h, i) => <button key={h.page.id + h.anchor + h.score} className={i === active ? 'hit active' : 'hit'} onClick={() => go(h)}>
        <strong><Mark text={h.label} query={query.trim()} /></strong>
        {h.excerpt && <small><Mark text={h.excerpt} query={query.trim()} /></small>}
      </button>)}
      {!hits.length && <p>{query.trim() ? 'No results.' : 'Type to search titles, headings and text.'}</p>}
    </div>
  </div>;
}
