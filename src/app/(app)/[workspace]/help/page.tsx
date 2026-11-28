import Link from "next/link";
import PageHeader from "../../../../components/Layout/PageHeader";

const TOPICS: [string, string, string][] = [
  ["Getting started", "Set up your workspace and approve your first task.", "/resources/getting-started"],
  ["Working with tasks", "Stages, proof and approval.", "/resources/tasks-guide"],
  ["Approving work", "How to review proof well.", "/resources/approvals-guide"],
  ["Reports and exports", "Hand over the numbers.", "/resources/reports-guide"],
  ["Plans and billing", "Free, Pro and how to pay.", "/resources/billing-guide"],
  ["Glossary", "The words ARGUS uses.", "/resources/glossary"],
];

export default function Page() {
  return (
    <><PageHeader />
      <div className="page-width page-pad px-5 pb-24 pt-3 md:px-8">
        <h1 className="text-[24px] font-semibold tracking-tight text-fg">Help</h1>
        <p className="mb-10 mt-1.5 text-[14.5px] text-[#7F7A69]">Guides open in a new tab. For anything else, ask your workspace admin or contact us.</p>
        <ul className="max-w-2xl divide-y divide-line border-y border-line">
          {TOPICS.map(([t, d, h]) => <li key={t}><Link href={h} target="_blank" className="block py-5 transition-colors hover:bg-hover"><span className="block text-[16.5px] font-semibold text-fg">{t}</span><span className="block text-[14px] text-[#7F7A69]">{d}</span></Link></li>)}
          <li><Link href="/contact-sales" target="_blank" className="block py-5 transition-colors hover:bg-hover"><span className="block text-[16.5px] font-semibold text-fg">Contact us</span><span className="block text-[14px] text-[#7F7A69]">Questions about plans, security or a problem.</span></Link></li>
        </ul>
      </div></>
  );
}