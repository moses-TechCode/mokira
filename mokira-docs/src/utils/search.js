const text = b => b.text || (b.items || b.rows?.flat() || []).join(' ');

// Title matches rank first, then headings, then body text.
export function search(docs, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = [];
  for (const page of docs) {
    const title = page.title.toLowerCase();
    if (title.includes(q)) hits.push({ page, label: page.title, excerpt: '', anchor: '', score: title === q ? 100 : 80 });
    let anchor = '', label = page.title;
    for (const b of page.blocks) {
      const body = text(b).replace(/[`*]/g, ''), at = body.toLowerCase().indexOf(q);
      if (b.type === 'heading') { anchor = b.id; label = `${page.title} › ${body}`; }
      if (at < 0 || hits.some(h => h.page === page && h.anchor === anchor && h.excerpt)) continue;
      const from = Math.max(0, at - 30);
      hits.push({ page, label, anchor, excerpt: body.slice(from, at + q.length + 50), score: b.type === 'heading' ? 60 : 20 });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 8);
}
