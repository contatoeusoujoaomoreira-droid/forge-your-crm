import { Fragment } from 'react';

const inline = (t: string) => t.split(/(\*\*[^*]+\*\*|\[A DEFINIR[^\]]*\])/g).map((p, i) =>
  p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong>
  : p.startsWith('[A DEFINIR') ? <mark key={i} className="rounded bg-destructive/15 px-1 text-destructive">{p}</mark>
  : <Fragment key={i}>{p}</Fragment>);

/** Renderiza o Markdown simples do documento sem HTML bruto. */
export default function DocContent({ content }: { content: string }) {
  const out: JSX.Element[] = []; let list: string[] = [];
  const flush = () => { if (list.length) out.push(<ul key={out.length} className="my-2 list-disc space-y-1 pl-6">{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>); list = []; };
  content.split('\n').forEach(raw => {
    const line = raw.trimEnd();
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (/^\s*[-*]\s+/.test(line)) { list.push(line.replace(/^\s*[-*]\s+/, '')); return; }
    flush();
    if (!line.trim()) return;
    if (h) { const cls = h[1].length === 1 ? 'text-2xl' : h[1].length === 2 ? 'text-xl' : 'text-lg'; out.push(<p key={out.length} className={`${cls} mt-5 mb-2 font-bold text-foreground`}>{inline(h[2])}</p>); return; }
    out.push(<p key={out.length} className="my-2 leading-relaxed">{inline(line)}</p>);
  });
  flush();
  return <div className="text-sm text-foreground/90">{out}</div>;
}
