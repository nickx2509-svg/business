import { redirect } from "next/navigation";
import { auth } from "../../lib/auth/session";
import connectDB from "../../lib/db";
import Company from "../../model/company.model";
import PaperHero from "../../components/marketing/PaperHero";
import DemoMock from "../../components/marketing/DemoMock";
import RoleStory from "../../components/marketing/RoleStory";
import RoleFinder from "../../components/marketing/RoleFinder";
import CapabilityMap from "../../components/marketing/CapabilityMap";
import AssistantDemo from "../../components/marketing/AssistantDemo";
import Trust from "../../components/marketing/Trust";
import Pricing from "../../components/marketing/Pricing";
import Reveal from "../../components/marketing/Reveal";
import { Ghost, Primary, Section, Title, ink } from "../../components/marketing/ui";
import CommunicateSection from "../../components/marketing/CommunicateSection";
import OrganizationSection from "../../components/marketing/OrganizationSection";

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
      <PaperHero />
      <section className="px-5 pb-28 md:px-10"><Reveal from="zoom" className="mx-auto max-w-[1000px]"><DemoMock /></Reveal></section>
      <RoleStory />
      <RoleFinder />
      <CommunicateSection />
      <OrganizationSection />
      <CapabilityMap />
      <AssistantDemo />
      <Trust />
      <Section id="pricing"><Title label="Pricing" title="Start free. Grow when you are ready." /><Pricing /></Section>
      <Section>
        <Reveal className="text-center">
          <h2 className={`mk-serif mx-auto max-w-[860px] text-[42px] leading-[1.05] md:text-[68px] ${ink}`}>Make &ldquo;done&rdquo; mean something.</h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4"><Primary>Try ARGUS</Primary><Ghost href="/contact-sales">Talk to sales</Ghost></div>
        </Reveal>
      </Section>
    </>
  );
}