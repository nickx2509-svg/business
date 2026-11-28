import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, Primary, Section, ink, muted } from "./ui";
import { pageOf, section } from "./content";

export default function Article({ k, slug }: { k: string; slug: string }) {
  const s = section(k), p = pageOf(k, slug);
  if (!s || !p) notFound();
  return (
    <>
      <PageHead label={`${s.label}${p.planned ? " · Planned" : ""}`} title={p.title} text={p.lead} />
      <Section>
        <article className="mx-auto max-w-[760px] space-y-14">
          {p.blocks.map((b) => (
            <div key={b.h}><h2 className={`mk-serif text-[34px] leading-tight ${ink}`}>{b.h}</h2>
              <p className={`mk-long mt-4 text-[20px] leading-9 ${muted}`}>{b.p}</p>
              {b.bullets && <ul className="mt-5 space-y-3">{b.bullets.map((x) => <li key={x} className={`mk-long flex gap-3 text-[19px] ${ink}`}><i className="mt-3.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#459FF1]" />{x}</li>)}</ul>}</div>))}
          <div className="flex flex-wrap items-center gap-6 border-t border-[#E3E5E8] pt-10 dark:border-white/10"><Primary>Try ARGUS</Primary><Link href={`/${k}`} className={`text-[17px] font-semibold underline underline-offset-4 ${ink}`}>More in {s.label}</Link></div>
        </article>
      </Section>
    </>
  );
}