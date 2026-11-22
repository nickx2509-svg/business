import { redirect } from "next/navigation";
import { auth } from "../../lib/auth/session";
import connectDB from "../../lib/db";
import Company from "../../model/company.model";
import Reveal from "../../components/marketing/Reveal";
import DemoMock from "../../components/marketing/DemoMock";
import { Ghost, ink, muted, Primary, Section } from "../../components/marketing/ui";

export default async function Home() {
  const session = await auth();
  if (session?.user) {
    if (!session.user.companyId) redirect("/auth/onboarding");
    await connectDB();
    const c = await Company.findById(session.user.companyId).select("slug").lean<{ slug?: string }>();
    if (c?.slug) redirect(`/${c.slug}`);
  }

  return (
    <>
      <section className="px-5 pb-20 pt-40 md:px-10 md:pt-48">
        <div className="mx-auto max-w-[1100px] text-center">
          <Reveal><p className="text-[17px] font-semibold text-[#459FF1]">Work you can prove, not just report</p></Reveal>
          <Reveal delay={80}><h1 className={`mx-auto mt-5 max-w-[960px] text-[46px] font-bold leading-[1.04] tracking-tight sm:text-[68px] md:text-[86px] ${ink}`}>Assign it. Prove it. Verify it.</h1></Reveal>
          <Reveal delay={160}><p className={`mx-auto mt-7 max-w-[720px] text-[21px] leading-9 md:text-[23px] ${muted}`}>ARGUS is the workforce operating system where every task ends with evidence. Nothing is done until it is verified.</p></Reveal>
          <Reveal delay={240}><div className="mt-10 flex flex-wrap justify-center gap-4"><Primary href="/auth/login">Start free</Primary><Ghost href="/how-it-works">See how it works</Ghost></div></Reveal>
        </div>
        <Reveal from="zoom" delay={300} className="mx-auto mt-16 max-w-[1000px]"><DemoMock /></Reveal>
      </section>

      <Section soft>
        <div className="grid gap-10 md:grid-cols-3">
          {[["Assign", "A manager creates the task and picks the right person."], ["Prove", "The person uploads photos, documents or a note as evidence."], ["Verify", "A manager confirms the proof, or sends it back with a reason."]].map(([t, d], i) => (
            <Reveal key={t} delay={i * 90}><div className="mk-card h-full rounded-2xl p-8"><p className="text-[16px] font-semibold text-[#459FF1]">0{i + 1}</p><h2 className={`mt-2 text-[30px] font-bold ${ink}`}>{t}</h2><p className={`mt-3 text-[18px] leading-8 ${muted}`}>{d}</p></div></Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal className="text-center"><h2 className={`mx-auto max-w-[800px] text-[38px] font-bold leading-tight tracking-tight md:text-[54px] ${ink}`}>Make “done” mean something.</h2><div className="mt-9 flex justify-center"><Primary href="/auth/login">Create your workspace</Primary></div></Reveal>
      </Section>
    </>
  );
}