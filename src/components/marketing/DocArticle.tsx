import Link from "next/link";
import { notFound } from "next/navigation";
import { Primary, ink, muted } from "./ui";
import { Rich } from "./rich";
import { menuCols, section } from "./content";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function DocArticle({ k, slug }: { k: string; slug: string }) {
  const s = section(k);
  const p = s?.pages.find((x) => x.slug === slug);
  if (!s || !p) notFound();
  const i = s.pages.findIndex((x) => x.slug === slug);
  const prev = s.pages[i - 1], next = s.pages[i + 1];

  return (
    <div className="px-5 pb-28 pt-44 md:px-10 md:pt-52">
      <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[240px_minmax(0,1fr)_200px]">
        <nav aria-label={`${s.label} documentation`} className="lg:sticky lg:top-40 lg:max-h-[calc(100dvh-11rem)] lg:self-start lg:overflow-y-auto">
          <Link href={`/${k}`} className={`mk-serif text-[24px] ${ink}`}>{s.label}</Link>
          {menuCols(k).map((c) => (
            <div key={c.h} className="mt-6">
              <p className={`mb-2 text-[12.5px] font-semibold uppercase tracking-[0.08em] ${muted}`}>{c.h}</p>
              <ul>{c.items.map((x) => (
                <li key={x.slug}><Link href={`/${k}/${x.slug}`} aria-current={x.slug === slug ? "page" : undefined} className={`flex items-center gap-2 border-l py-1.5 pl-4 text-[15.5px] font-semibold transition-colors ${x.slug === slug ? "border-[#459FF1] text-[#459FF1]" : `border-[#E3E5E8] hover:border-[#2A2A2A] dark:border-white/15 ${muted}`}`}>{x.title}{x.planned && <span className="text-[11px]">Planned</span>}</Link></li>
              ))}</ul>
            </div>
          ))}
        </nav>

        <article className="min-w-0 max-w-[760px]">
          <p className="text-[15px] font-semibold text-[#459FF1]">{s.label}{p.planned ? " · Planned" : ""}</p>
          <h1 className={`mk-serif mt-3 text-[44px] leading-[1.05] md:text-[56px] ${ink}`}>{p.title}</h1>
          <p className={`mk-long mt-5 text-[22px] leading-9 ${muted}`}>{p.lead}</p>

          <div className="mt-14 space-y-14">
            {p.blocks.map((b) => (
              <section key={b.h} id={slugify(b.h)} className="scroll-mt-32">
                <h2 className={`mk-serif text-[30px] leading-tight ${ink}`}>{b.h}</h2>
                <p className={`mk-long mt-4 text-[20px] leading-[1.85] ${ink}`}><Rich text={b.p} /></p>
                {b.steps && <ol className="mt-5 space-y-3">{b.steps.map((x, n) => <li key={x} className={`mk-long flex gap-4 text-[19px] leading-8 ${ink}`}><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#459FF1] font-sans text-[14px] font-bold text-[#459FF1]">{n + 1}</span><span><Rich text={x} /></span></li>)}</ol>}
                {b.bullets && <ul className="mt-5 space-y-3">{b.bullets.map((x) => <li key={x} className={`mk-long flex gap-3 text-[19px] leading-8 ${ink}`}><i className="mt-3.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#459FF1]" /><span><Rich text={x} /></span></li>)}</ul>}
                {b.note && <p className={`mk-long mt-6 border-l-2 border-[#459FF1] pl-5 text-[18px] leading-8 ${muted}`}><Rich text={b.note} /></p>}
              </section>
            ))}
          </div>

          <div className="mt-16 grid gap-4 border-t border-[#E3E5E8] pt-8 dark:border-white/10 sm:grid-cols-2">
            {prev ? <Link href={`/${k}/${prev.slug}`} className="mk-card rounded-xl p-5"><span className={`text-[13px] ${muted}`}>Previous</span><span className={`mt-1 block text-[18px] font-bold ${ink}`}>{prev.title}</span></Link> : <span />}
            {next && <Link href={`/${k}/${next.slug}`} className="mk-card rounded-xl p-5 sm:text-right"><span className={`text-[13px] ${muted}`}>Next</span><span className={`mt-1 block text-[18px] font-bold ${ink}`}>{next.title}</span></Link>}
          </div>
          <div className="mt-10"><Primary>Try ARGUS</Primary></div>
        </article>

        <aside className="hidden lg:sticky lg:top-40 lg:block lg:self-start">
          <p className={`mb-3 text-[12.5px] font-semibold uppercase tracking-[0.08em] ${muted}`}>On this page</p>
          <ul className="space-y-2">{p.blocks.map((b) => <li key={b.h}><a href={`#${slugify(b.h)}`} className={`text-[14.5px] font-medium leading-5 hover:text-[#459FF1] ${muted}`}>{b.h}</a></li>)}</ul>
        </aside>
      </div>
    </div>
  );
}