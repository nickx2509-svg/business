import { HL } from "../tasks/taskMarks";

const TONE: Record<string, string> = { blue: HL.blue, amber: HL.amber, rose: HL.rose, gray: HL.gray };
const PALETTE = [HL.blue, HL.amber, HL.rose, HL.gray, "#8A8D91", "#A9ACB1"];
const SANS = { fontFamily: "var(--font-hanken), 'Hanken Grotesk', system-ui, sans-serif" };

function inline(text: string, key: string): React.ReactNode[] {
  return text.split(/(\[\[[^\]]+?\]\]|__[^_]+?__|\*\*[^*]+?\*\*)/g).filter(Boolean).map((t, i) => {
    const k = `${key}-${i}`;
    const pill = /^\[\[(.+?)(?:\|(blue|amber|rose|gray))?\]\]$/.exec(t);
    if (pill) { const c = TONE[pill[2] ?? "gray"]; return <span key={k} style={{ ...SANS, background: `${c}26`, color: c }} className="mx-0.5 inline-block rounded-md px-2 py-0.5 text-[0.84em] font-medium leading-snug">{pill[1]}</span>; }
    const u = /^__(.+)__$/.exec(t);
    if (u) return <u key={k} className="decoration-[#70B8FE] decoration-2 underline-offset-[5px]">{u[1]}</u>;
    const b = /^\*\*(.+)\*\*$/.exec(t);
    if (b) return <strong key={k} className="font-semibold text-fg">{b[1]}</strong>;
    return <span key={k}>{t}</span>;
  });
}

type Datum = { label: string; value: number };
type Chart = { type: "bar" | "donut"; title?: string; data: Datum[] };

function parseChart(raw: string): Chart | null {
  try {
    const j = JSON.parse(raw);
    const data = Array.isArray(j.data) ? j.data.slice(0, 10).filter((d: Datum) => typeof d?.label === "string" && Number.isFinite(d?.value) && d.value >= 0) : [];
    if (!data.length || (j.type !== "bar" && j.type !== "donut")) return null;
    return { type: j.type, title: typeof j.title === "string" ? j.title.slice(0, 80) : undefined, data };
  } catch { return null; }
}

function ChartView({ c }: { c: Chart }) {
  const total = c.data.reduce((n, d) => n + d.value, 0) || 1;
  const max = Math.max(1, ...c.data.map((d) => d.value));
  return (
    <figure className="my-6 rounded-2xl border border-line px-6 py-5" style={SANS}>
      {c.title && <figcaption className="mb-4 text-[14px] font-medium text-fg">{c.title}</figcaption>}
      {c.type === "bar" ? (
        <ul className="space-y-3">{c.data.map((d, i) => (
          <li key={i} className="grid grid-cols-[110px_1fr_40px] items-center gap-3 text-[13.5px]">
            <span className="truncate text-[#7F7A69]">{d.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${(d.value / max) * 100}%`, background: PALETTE[i % PALETTE.length] }} /></span>
            <span className="tabular text-right text-fg">{d.value}</span>
          </li>))}</ul>
      ) : (
        <div className="flex flex-wrap items-center gap-8">
          <svg viewBox="0 0 36 36" className="h-36 w-36 -rotate-90" role="img" aria-label={c.title ?? "Chart"}>
            <circle cx="18" cy="18" r="15.9155" fill="none" stroke="var(--active)" strokeWidth="3.4" />
            {(() => { let off = 0; return c.data.map((d, i) => { const p = (d.value / total) * 100; const el = <circle key={i} cx="18" cy="18" r="15.9155" fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="3.4" strokeDasharray={`${p} ${100 - p}`} strokeDashoffset={-off} />; off += p; return el; }); })()}
          </svg>
          <ul className="space-y-2 text-[13.5px]">{c.data.map((d, i) => <li key={i} className="flex items-center gap-2.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} /><span className="text-[#7F7A69]">{d.label}</span><span className="tabular text-fg">{d.value}</span></li>)}</ul>
        </div>
      )}
    </figure>
  );
}

export default function AnswerView({ text }: { text: string }) {
  const parts = text.split(/```chart\s*([\s\S]*?)```/g); // odd indexes are chart JSON
  return (
    <div className="font-detail text-[17px] leading-[1.8] text-[#D6D3CA]">
      {parts.map((part, pi) => {
        if (pi % 2) { const c = parseChart(part); return c ? <ChartView key={pi} c={c} /> : null; }
        const blocks = part.trim().split(/\n{2,}/).filter(Boolean);
        return blocks.map((b, bi) => {
          const key = `${pi}-${bi}`;
          const lines = b.split("\n");
          if (/^#{1,3}\s/.test(b)) return <h3 key={key} style={SANS} className="mb-2 mt-7 text-[15px] font-semibold text-fg">{b.replace(/^#{1,3}\s+/, "")}</h3>;
          if (lines.every((l) => /^[-*]\s+/.test(l))) return <ul key={key} className="my-3 space-y-2 pl-1">{lines.map((l, i) => <li key={i} className="flex gap-3"><i className="mt-[0.8em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#7F7A69]" /><span>{inline(l.replace(/^[-*]\s+/, ""), `${key}-${i}`)}</span></li>)}</ul>;
          return <p key={key} className="my-3 first:mt-0">{inline(lines.join(" "), key)}</p>;
        });
      })}
    </div>
  );
}