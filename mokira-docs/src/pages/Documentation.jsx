import { useState, useEffect } from 'mokira';
import { docs, groups } from '../content';
import { Block as Markdown } from '../components/Markdown';

export default function Documentation({ page, anchor, menu }) {
  const [seen, setSeen] = useState('');
  const headings = page.blocks.filter(b => b.type === 'heading');
  const index = docs.indexOf(page);
  useEffect(() => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView(); else scrollTo(0, 0);
  }, [page.id, anchor]);
  useEffect(() => {
    setSeen('');
    if (!window.IntersectionObserver) return;
    const watch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setSeen(e.target.id)), { rootMargin: '-60px 0px -60% 0px' });
    document.querySelectorAll('main h2[id]').forEach(h => watch.observe(h));
    return () => watch.disconnect();
  }, [page.id]);
  const order = groups.flatMap(g => g[1]).map(id => docs.find(d => d.id === id));
  const at = order.indexOf(page);
  const step = (p, label) => p ? <a className="step" href={`#/docs/${p.id}`}><small>{label}</small>{p.title}</a> : <span />;
  return <div className="layout">
    <nav className={menu ? 'side open' : 'side'} aria-label="Documentation">
      {groups.map(([name, ids]) => <details key={name} open><summary>{name}</summary>
        {ids.map(id => <a key={id} href={`#/docs/${id}`} className={id === page.id ? 'active' : ''} aria-current={id === page.id ? 'page' : null}>{docs.find(d => d.id === id).title}</a>)}
      </details>)}
    </nav>
    <main id="content">
      <small className="crumb"><a href="#/">Home</a> / {groups.find(g => g[1].includes(page.id))[0]} / {page.title}</small>
      <h1>{page.title}</h1>
      {page.blocks.map((b, i) => <Markdown key={page.id + i} block={b} />)}
      <footer>{step(order[at - 1], '← Previous')}{step(order[at + 1], 'Next →')}</footer>
    </main>
    <aside>{headings.length > 0 && <div><h4>On this page</h4>
      {headings.map(h => <a key={h.id} className={seen === h.id ? 'active' : ''} href={`#/docs/${page.id}/${h.id}`}>{h.text.replace(/`/g, '')}</a>)}</div>}</aside>
  </div>;
}
