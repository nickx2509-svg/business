import Reveal from "../../../components/marketing/Reveal";
import { PageHead, Section, ink, muted } from "../../../components/marketing/ui";

const P = [
  ["Private by default", "Files are never public. Every download is checked against your company and your access."],
  ["Private chats stay private", "Admins cannot read other people’s direct messages. Membership is required for everything."],
  ["Roles enforced on the server", "Hiding a button is not security. Every action is checked again where the data lives."],
  ["A record of what happened", "Task history, verification and exports are logged so you can answer “who approved this?”."],
  ["Short-lived sessions", "Access tokens expire quickly and refresh tokens rotate. Reuse of an old token ends that sign-in."],
  ["Company isolation", "Every record belongs to one company, and every query is limited to it."],
];

export default function Page() {
  return (
    <>
      <PageHead label="Security" title="Built to be audited." text="The rules are enforced where the data lives, not only in the interface." />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {P.map(([t, d], i) => <Reveal key={t} delay={(i % 2) * 90}><div className="mk-card h-full rounded-2xl p-8"><h2 className={`text-[24px] font-bold ${ink}`}>{t}</h2><p className={`mt-3 text-[18px] leading-8 ${muted}`}>{d}</p></div></Reveal>)}
        </div>
      </Section>
    </>
  );
}