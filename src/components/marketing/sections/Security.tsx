import { EyeOff, History, KeyRound, Lock } from "lucide-react";
import Reveal from "../Reveal";

const P = [
  { I: Lock, c: "#459FF1", t: "Private by default", d: "Files are never public. Every download is checked against your company and your access." },
  { I: EyeOff, c: "#B66FD9", t: "Private chats stay private", d: "Admins cannot read other people’s direct messages. Membership is required for everything." },
  { I: KeyRound, c: "#EBA35B", t: "Roles enforced on the server", d: "Hiding a button is not security. Every action is checked again where the data lives." },
  { I: History, c: "#94DD5F", t: "A record of what happened", d: "Task history, verification and exports are logged so you can answer “who approved this?”." },
];

export default function Security() {
  return (
    <section className="bg-[#F4F2EE] px-5 py-28 dark:bg-[#1A1918] md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="max-w-[760px]">
          <p className="text-[17px] font-semibold text-[#94DD5F]">Trust</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[54px]">Built to be audited.</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {P.map((p, i) => (
            <Reveal key={p.t} delay={i * 90}>
              <div style={{ "--accent": p.c } as React.CSSProperties} className="card-hover h-full rounded-3xl bg-white p-7 dark:bg-[#1F1E1D]">
                <p.I size={30} strokeWidth={1.6} style={{ color: p.c }} />
                <h3 className="mt-5 text-[22px] font-bold text-[#2A2A2A] dark:text-[#F1EFEA]">{p.t}</h3>
                <p className="mt-2.5 text-[17px] leading-7 text-[#2A2A2A]/75 dark:text-[#F1EFEA]/70">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}