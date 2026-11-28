import Reveal from "./Reveal";
import { Section, Title, ink, muted } from "./ui";
import { Rich } from "./rich";

const P = [
  ["Checked on the server", "Hiding a button is not security. Every request is checked again against your __sign-in, company and role__."],
  ["Private means private", "__Admins cannot read other people's direct messages.__ Membership is required for everything."],
  ["Files are never public", "Every download is checked against the task or project it belongs to, and the file type is verified from its contents."],
  ["A record of what happened", "Approvals, proof and report exports are recorded, so you can answer __who approved this__."],
];

export default function Trust() {
  return (
    <Section id="trust" soft>
      <Title label="Trust" title="Built to be audited." text="We list what ARGUS does, and we do not claim certifications we do not hold." />
      <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">
        {P.map(([t, d], i) => (
          <Reveal key={t} delay={(i % 2) * 90}>
            <div className="border-t border-[#C8CACD] pt-6 dark:border-white/20"><h3 className={`mk-serif text-[26px] ${ink}`}>{t}</h3><p className={`mk-long mt-3 text-[18px] leading-8 ${muted}`}><Rich text={d} /></p></div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}