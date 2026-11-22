import Link from "next/link";

const L = [["Features", "/features"], ["How it works", "/how-it-works"], ["Security", "/security"], ["Pricing", "/pricing"], ["FAQ", "/faq"]];

export default function Footer() {
  return (
    <footer className="border-t border-[#E3E5E8] px-5 py-14 dark:border-white/10 md:px-10">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-start justify-between gap-10">
        <div className="max-w-[340px]">
          <div className="flex items-center gap-2.5"><img src="/Logo.svg" alt="" className="h-7 w-auto" /><span className="text-[21px] font-semibold tracking-wide text-[#2A2A2A] dark:text-[#F2F3F4]">ARGUS</span></div>
          <p className="mt-4 text-[17px] leading-7 text-[#5F6368] dark:text-[#A3A6AA]">The workforce operating system for accountable, verifiable work.</p>
        </div>
        <ul className="flex flex-wrap gap-x-10 gap-y-3">{L.map(([t, h]) => <li key={h}><Link href={h} className="text-[17px] text-[#2A2A2A] hover:text-[#459FF1] dark:text-[#F2F3F4]">{t}</Link></li>)}<li><Link href="/auth/login" className="text-[17px] text-[#2A2A2A] hover:text-[#459FF1] dark:text-[#F2F3F4]">Sign in</Link></li></ul>
      </div>
      <p className="mx-auto mt-12 max-w-[1100px] text-[15px] text-[#5F6368] dark:text-[#A3A6AA]">© {new Date().getFullYear()} ARGUS. All rights reserved.</p>
    </footer>
  );
}