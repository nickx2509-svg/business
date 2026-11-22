import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "../Reveal";

export default function Cta() {
  return (
    <section className="px-5 py-28 md:px-8">
      <Reveal from="zoom" className="relative mx-auto max-w-[1100px] overflow-hidden rounded-[40px] bg-[#2A2A2A] px-8 py-20 text-center md:px-16">
        <span className="glow -left-10 top-0 h-72 w-72 bg-[#B66FD9]" />
        <span className="glow -right-10 bottom-0 h-72 w-72 bg-[#459FF1]" style={{ animationDelay: "-6s" }} />
        <div className="relative">
          <h2 className="text-[40px] font-bold leading-tight tracking-tight text-white md:text-[62px]">Make “done” mean something.</h2>
          <p className="mx-auto mt-6 max-w-[640px] text-[21px] leading-9 text-[#C8CACD]">Set up your workspace in a few minutes. Invite your team and assign the first task today.</p>
          <Link href="/auth/login" className="group mt-10 inline-flex h-14 items-center gap-2.5 rounded-full bg-white px-9 text-[19px] font-semibold text-[#2A2A2A] transition-all hover:-translate-y-0.5 hover:bg-[#94DD5F]">Create your workspace <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" /></Link>
        </div>
      </Reveal>
    </section>
  );
}