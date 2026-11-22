"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function AuthVideoPanel() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // still image only
    ref.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };

  return (
    /* The padding is the margin: 24px top, bottom and sides. The frame sticks while the left side scrolls. */
    <div className="sticky top-0 hidden h-dvh p-6 lg:block">
      <div className="relative h-full overflow-hidden rounded-2xl border border-line bg-[#1A1918]">
        <video ref={ref} muted loop playsInline preload="metadata" poster="/hero.jpg" className="h-full w-full object-cover">
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#1A1918]/55" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-8">
          <div className="flex-1">
            <p className="max-w-sm text-[26px] font-semibold leading-tight tracking-tight text-[#EDEBE6]">
              The operating system for accountable, verifiable work.
            </p>
            <p className="mt-2 text-[14px] text-[#8C8880]">Assign. Prove. Verify.</p>
          </div>
          <button type="button" onClick={toggle} aria-label={playing ? "Pause background video" : "Play background video"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3D3B38] text-[#C4BFB8] transition-colors duration-100 hover:bg-white/10">
            {playing ? <Pause size={15} strokeWidth={1.8} /> : <Play size={15} strokeWidth={1.8} />}
          </button>
        </div>
      </div>
    </div>
  );
}