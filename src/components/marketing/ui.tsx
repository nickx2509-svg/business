import Link from "next/link";
import Reveal from "./Reveal";

export const ink = "text-[#2A2A2A] dark:text-[#F2F3F4]";
export const muted = "text-[#5F6368] dark:text-[#A3A6AA]";

export const Primary = ({ href = "/auth/login", children = "Try ARGUS" }: { href?: string; children?: React.ReactNode }) => (
  <Link href={href} className="inline-flex h-14 items-center rounded-full bg-[#2A2A2A] px-8 text-[18px] font-semibold text-white transition-colors hover:bg-black dark:bg-white dark:text-[#2A2A2A] dark:hover:bg-[#C8CACD]">{children}</Link>
);
export const Ghost = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className={`inline-flex h-14 items-center rounded-full border border-[#C8CACD] px-8 text-[18px] font-semibold transition-colors hover:border-[#2A2A2A] dark:border-white/25 dark:hover:border-white ${ink}`}>{children}</Link>
);

export function PageHead({ label, title, text }: { label: string; title: string; text?: string }) {
  return (
    <header className="px-5 pb-16 pt-44 md:px-10 md:pt-52">
      <Reveal className="mx-auto max-w-[1100px]">
        <p className="text-[17px] font-semibold text-[#459FF1]">{label}</p>
        <h1 className={`mk-serif mt-4 max-w-[900px] text-[46px] leading-[1.04] md:text-[72px] ${ink}`}>{title}</h1>
        {text && <p className={`mk-long mt-6 max-w-[760px] text-[22px] leading-9 ${muted}`}>{text}</p>}
      </Reveal>
    </header>
  );
}

export const Section = ({ children, soft, id }: { children: React.ReactNode; soft?: boolean; id?: string }) => (
  <section id={id} className={`scroll-mt-28 px-5 py-28 md:px-10 ${soft ? "bg-[#F5F6F7] dark:bg-[#1B1B1B]" : ""}`}><div className="mx-auto max-w-[1180px]">{children}</div></section>
);

export const Title = ({ label, title, text }: { label?: string; title: string; text?: string }) => (
  <Reveal className="mb-14 max-w-[820px]">
    {label && <p className="text-[17px] font-semibold text-[#459FF1]">{label}</p>}
    <h2 className={`mk-serif mt-3 text-[40px] leading-[1.06] md:text-[60px] ${ink}`}>{title}</h2>
    {text && <p className={`mk-long mt-5 text-[21px] leading-9 ${muted}`}>{text}</p>}
  </Reveal>
);