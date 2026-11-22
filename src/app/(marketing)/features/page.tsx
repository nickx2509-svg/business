import Reveal from "../../../components/marketing/Reveal";
import { PageHead, Section, ink, muted } from "../../../components/marketing/ui";

const F = [
  ["Tasks with real proof", "Photos, PDFs, Word and Excel files, audio and notes. Work material goes in, proof comes out, all private."],
  ["Projects that stay honest", "Progress is counted from real tasks, never typed in. Health changes as soon as work falls behind the calendar."],
  ["Teams and departments", "Model how your company works. Leads, heads, gaps and workloads are visible at a glance."],
  ["Messenger and broadcasts", "Direct messages, groups and company announcements that track who has acknowledged them."],
  ["Meetings tied to work", "Start a review call from a task, check the proof together and turn action items into tasks."],
  ["Reports you can hand over", "Excel, PDF, Word and CSV exports with the filters you choose. Every export is logged."],
  ["Role-based home pages", "Admins see the company, managers see their team, and employees see what to do next."],
  ["Notifications and inbox", "A single place for alerts, chats and announcements, with quick replies and acknowledgments."],
];

export default function Page() {
  return (
    <>
      <PageHead label="Features" title="One system instead of five tools." text="Everything a team needs to assign work, prove it and keep a record." />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {F.map(([t, d], i) => (
            <Reveal key={t} delay={(i % 2) * 90}><article className="mk-card h-full rounded-2xl p-8"><h2 className={`text-[26px] font-bold ${ink}`}>{t}</h2><p className={`mt-3 text-[18px] leading-8 ${muted}`}>{d}</p></article></Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}