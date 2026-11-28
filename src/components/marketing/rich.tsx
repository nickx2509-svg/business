export function Rich({ text }: { text: string }) {
  return (
    <>{text.split(/(__[^_]+__)/g).map((t, i) =>
      t.length > 4 && t.startsWith("__") && t.endsWith("__")
        ? <u key={i} className="font-semibold decoration-[#459FF1] decoration-2 underline-offset-[6px]">{t.slice(2, -2)}</u>
        : <span key={i}>{t}</span>)}</>
  );
}