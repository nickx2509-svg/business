import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "./Reveal";
import { PageHead, Section, ink, muted } from "./ui";
import { menuCols, section } from "./content";

export default function SectionIndex({ k }: { k: string }) {
  const s = section(k);
  if (!s) notFound();
  return (
    <>
      <PageHead label={s.label} title={s.lead} />
      <Section>
        <div className="space-y-14">
          {menuCols(k).map((c) => (
            <div key={c.h}>
              <p className={`mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] ${muted}`}>{c.h}</p>
              <div className="grid gap-5 md:grid-cols-2">
                {c.items.map((p, i) => (
                  <Reveal key={p.slug} delay={(i % 2) * 80}>
                    <Link href={`/${k}/${p.slug}`} className="mk-card block h-full rounded-2xl p-8">
                      <span className={`mk-serif flex items-center gap-3 text-[26px] ${ink}`}>{p.title}{p.planned && <span className="rounded bg-[#459FF1]/15 px-2 py-0.5 font-sans text-[12px] font-semibold text-[#459FF1]">Planned</span>}</span>
                      <span className={`mk-long mt-2 block text-[17.5px] leading-8 ${muted}`}>{p.lead}</span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}