import CodeBlock from './CodeBlock';

const inline = text => text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) =>
  part.startsWith('`') ? <code key={i}>{part.slice(1, -1)}</code>
  : part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part);

export function Block({ block }) {
  if (block.type === 'code') return <CodeBlock lang={block.lang} text={block.text} />;
  if (block.type === 'heading') return <h2 id={block.id}>{block.text.replace(/`/g, '')}</h2>;
  if (block.type === 'list') return <ul>{block.items.map((t, i) => <li key={i}>{inline(t)}</li>)}</ul>;
  if (block.type === 'table') {
    const [head, ...body] = block.rows;
    return <div className="scroll"><table>
      <thead><tr>{head.map((c, i) => <th key={i}>{inline(c)}</th>)}</tr></thead>
      <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
    </table></div>;
  }
  return <p>{inline(block.text)}</p>;
}
