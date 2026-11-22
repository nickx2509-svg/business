import Link from "next/link";
import Reveal from "./Reveal";

export const ink = "text-[#2A2A2A] dark:text-[#F2F3F4]";
export const muted = "text-[#5F6368] dark:text-[#A3A6AA]";

export const Primary = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="inline-flex h-14 items-center rounded-full bg-[#2A2A2A] px-8 text-[18px] font-semibold text-white transition-colors hover:bg-black dark:bg-white dark:text-[#2A2A2A] dark:hover:bg-[#C8CACD]">{children}</Link>
);
export const Ghost = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className={`inline-flex h-14 items-center rounded-full border border-[#C8CACD] px-8 text-[18px] font-semibold transition-colors hover:border-[#2A2A2A] dark:border-white/20 dark:hover:border-white ${ink}`}>{children}</Link>
);

export function PageHead({ label, title, text }: { label: string; title: string; text?: string }) {
  return (
    <header className="border-b border-[#E3E5E8] px-5 pb-20 pt-40 dark:border-white/10 md:px-10 md:pt-48">
      <Reveal className="mx-auto max-w-[1100px]">
        <p className="text-[17px] font-semibold text-[#459FF1]">{label}</p>
        <h1 className={`mt-4 max-w-[900px] text-[44px] font-bold leading-[1.06] tracking-tight md:text-[68px] ${ink}`}>{title}</h1>
        {text && <p className={`mt-6 max-w-[760px] text-[21px] leading-9 ${muted}`}>{text}</p>}
      </Reveal>
    </header>
  );
}

export const Section = ({ children, soft }: { children: React.ReactNode; soft?: boolean }) => (
  <section className={`px-5 py-24 md:px-10 ${soft ? "bg-[#F5F6F7] dark:bg-[#1B1B1B]" : ""}`}><div className="mx-auto max-w-[1100px]">{children}</div></section>
);