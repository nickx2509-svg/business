const NAMES = ["Facilities", "Construction", "Hospitality", "Logistics", "Healthcare", "Retail", "Manufacturing", "Education", "Field services", "Property"];

export default function Trusted() {
  const list = [...NAMES, ...NAMES];
  return (
    <section aria-label="Industries" className="border-y border-[#E6E3DD] py-10 dark:border-white/10">
      <p className="mb-6 text-center text-[16px] font-medium text-[#2A2A2A]/60 dark:text-[#F1EFEA]/55">Built for teams where the work happens in the real world</p>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="marquee flex w-max gap-4">
          {list.map((n, i) => <li key={i} className="rounded-full border border-[#C8CACD] px-7 py-3 text-[19px] font-semibold text-[#2A2A2A] dark:border-white/15 dark:text-[#F1EFEA]">{n}</li>)}
        </ul>
      </div>
    </section>
  );
}