export const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// One page per "## " heading. Code fences and indented blocks are kept whole.
export function parse(source) {
  const pages = [];
  const lines = source.split('\n');
  let page, i = 0;
  const take = test => { const out = []; while (i < lines.length && test(lines[i])) out.push(lines[i++]); return out; };
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('## ')) {
      const title = line.slice(3).replace(/^\d+\.\s*/, '');
      page = { title, id: slug(title), blocks: [] };
      pages.push(page); i++;
    } else if (!page || !line.trim()) i++;
    else if (line.startsWith('```')) {
      i++;
      page.blocks.push({ type: 'code', lang: line.slice(3) || 'text', text: take(l => !l.startsWith('```')).join('\n') });
      i++;
    } else if (line.startsWith('    ')) page.blocks.push({ type: 'code', lang: 'shell', text: take(l => l.startsWith('    ')).map(l => l.slice(4)).join('\n') });
    else if (line.startsWith('|')) {
      const rows = take(l => l.startsWith('|')).filter(l => !/^[|\s:-]+$/.test(l)).map(l => l.slice(1, -1).split('|').map(c => c.trim()));
      page.blocks.push({ type: 'table', rows });
    } else if (/^(- |\d+\. )/.test(line)) page.blocks.push({ type: 'list', items: take(l => /^(- |\d+\. )/.test(l)).map(l => l.replace(/^(- |\d+\. )/, '')) });
    else if (line.startsWith('### ')) { page.blocks.push({ type: 'heading', text: line.slice(4) }); i++; }
    else {
      const text = [lines[i++], ...take(l => l.trim() && !/^(#|```|\||- |\d+\. | {4})/.test(l))].join(' ');
      const label = /^\*\*(.+?):?\*\*:?$/.exec(text);
      page.blocks.push(label ? { type: 'heading', text: label[1] } : { type: 'p', text });
    }
  }
  for (const p of pages) {
    const seen = {};
    for (const b of p.blocks.filter(b => b.type === 'heading')) {
      const base = slug(b.text), n = (seen[base] = (seen[base] || 0) + 1);
      b.id = n > 1 ? `${base}-${n}` : base;
    }
  }
  return pages;
}

