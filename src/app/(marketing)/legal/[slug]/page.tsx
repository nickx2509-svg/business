import { notFound } from "next/navigation";
import { LEGAL } from "../../../../components/marketing/legal";
import { PageHead, Section, ink, muted } from "../../../../components/marketing/ui";

export const dynamicParams = false;
export const generateStaticParams = () => LEGAL.map((l) => ({ slug: l.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const l = LEGAL.find((x) => x.slug === (await params).slug);
  if (!l) notFound();
  return (
    <>
      <PageHead label="Legal" title={l.title} text={l.intro} />
      <Section>
        <article className="mx-auto max-w-[760px]">
          <p className="mb-10 rounded-xl border border-[#C98D51] px-5 py-4 text-[15px] font-medium text-[#A9702F]">Draft. This page has not been reviewed by a lawyer and is not final. Text in [brackets] is still to be written.</p>
          <div className="space-y-10">{l.sections.map((s) => <section key={s.h}><h2 className={`mk-serif text-[28px] ${ink}`}>{s.h}</h2><p className={`mk-long mt-3 text-[19px] leading-9 ${muted}`}>{s.p}</p></section>)}</div>
        </article>
      </Section>
    </>
  );
}