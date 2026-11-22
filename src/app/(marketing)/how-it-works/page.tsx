import Reveal from "../../../components/marketing/Reveal";
import { Primary, PageHead, Section, ink, muted } from "../../../components/marketing/ui";

const S = [
  ["Assign", "A manager creates a task, attaches drawings or photos and picks the right person. The picker suggests who has the lightest workload."],
  ["Prove", "The person does the work and uploads evidence. Once submitted, the proof is locked so it cannot be swapped."],
  ["Verify", "A manager who is not the assignee checks the proof. They confirm it, or send it back with a written reason."],
  ["Improve", "See how fast work gets verified, what passes first time, and which tasks are stuck waiting."],
];

export default function Page() {
  return (
    <>
      <PageHead label="How it works" title="Done means proven." text="Most tools let anyone tick a box. ARGUS asks for evidence and keeps a record of who did what and who approved it." />
      <Section>
        <ol className="divide-y divide-[#E3E5E8] dark:divide-white/10">
          {S.map(([t, d], i) => (
            <Reveal as="li" key={t}><div className="grid gap-4 py-12 md:grid-cols-[120px_1fr_2fr] md:gap-10"><p className="text-[18px] font-semibold text-[#459FF1]">Step {i + 1}</p><h2 className={`text-[34px] font-bold ${ink}`}>{t}</h2><p className={`text-[19px] leading-9 ${muted}`}>{d}</p></div></Reveal>
          ))}
        </ol>
        <div className="mt-6"><Primary href="/auth/login">Try it free</Primary></div>
      </Section>
    </>
  );
}