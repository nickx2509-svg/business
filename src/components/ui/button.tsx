export const Btn = ({ icon, label }: any) => (
  <button className="flex items-center gap-2 px-4 py-2 border border-[#2F3336] text-[10px] uppercase font-bold tracking-widest hover:bg-white hover:text-black transition-all">
    {icon} {label}
  </button>
);
