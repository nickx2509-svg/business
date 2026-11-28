"use client";

import { useEffect, useRef } from "react";
import { Track, type Participant } from "livekit-client";
import { MicOff } from "lucide-react";

export const BLUE = "#70B8FE";
export const MUTED = "text-[#8C887B]";
export const field = "w-full rounded-lg bg-[#262626] px-3.5 text-[14.5px] text-[#EDEDED] outline-none placeholder:text-[#7F7A69] focus:ring-2 focus:ring-[#257DE0]";

export function Initial({ name, size = 40 }: { name: string; size?: number }) {
  return <span style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }} className="flex shrink-0 items-center justify-center rounded-full bg-[#2E2E2E] font-semibold text-[#EDEDED]">{(Array.from(name.trim())[0] ?? "?").toUpperCase()}</span>;
}

export function Vid({ track, mirror, fit = "cover" }: { track?: Track; mirror?: boolean; fit?: "cover" | "contain" }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; if (!el || !track) return; track.attach(el); return () => { track.detach(el); }; }, [track]);
  return <video ref={ref} autoPlay playsInline muted className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"}`} style={mirror ? { transform: "scaleX(-1)" } : undefined} />;
}

function Signal({ p }: { p: Participant }) {
  const q = String(p.connectionQuality);
  if (q === "unknown") return null;
  const n = q === "excellent" ? 3 : q === "good" ? 2 : q === "poor" ? 1 : 0;
  return (
    <span title={`Connection: ${q}`} className="flex items-end gap-px" aria-label={`Connection ${q}`}>
      {[1, 2, 3].map((i) => <i key={i} className="w-[3px] rounded-sm" style={{ height: 4 + i * 3, background: i <= n ? (n === 1 ? "#C98D51" : BLUE) : "#4A4A48" }} />)}
    </span>
  );
}

export function Tile({ p, small, pip }: { p: Participant; small?: boolean; pip?: boolean }) {
  const cam = p.getTrackPublication(Track.Source.Camera);
  const mic = p.getTrackPublication(Track.Source.Microphone);
  const video = !!cam?.track && !cam.isMuted;
  const muted = !mic || mic.isMuted;
  const compact = small || pip;
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-[#1E1E1E] transition-shadow duration-200 ${pip ? "rounded-xl" : "rounded-2xl"} ${small ? "h-full w-[190px] shrink-0" : "h-full w-full"}`}
      style={{ boxShadow: p.isSpeaking ? `0 0 0 2px ${BLUE}` : "0 0 0 1px rgba(255,255,255,.06)" }}>
      {video ? <Vid track={cam!.track} mirror={p.isLocal} /> : <Initial name={p.name || "?"} size={compact ? 42 : 96} />}
      <div className="absolute bottom-2 left-2 flex max-w-[85%] items-center gap-1.5 rounded-lg bg-black/55 px-2 py-1 text-[12.5px] font-medium text-[#EDEDED] backdrop-blur-sm">
        {muted && <MicOff size={12} className="shrink-0 text-[#DE6E78]" />}<span className="truncate">{p.isLocal ? "You" : p.name}</span>
      </div>
      {!pip && <div className="absolute right-2 top-2 rounded-md bg-black/45 px-1.5 py-1 backdrop-blur-sm"><Signal p={p} /></div>}
    </div>
  );
}

/* A dock button with a tooltip */
export function DockBtn({ label, on, off, onClick, children, dot, hideSm }: { label: string; on?: boolean; off?: boolean; onClick: () => void; children: React.ReactNode; dot?: boolean; hideSm?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={on ?? off} className={`group relative h-12 w-12 items-center justify-center rounded-xl transition-colors ${hideSm ? "hidden sm:flex" : "flex"} ${off || on ? "bg-[#EFEFEF] text-[#1F1F1F] hover:bg-[#D7D7D7]" : "text-[#EDEDED] hover:bg-[#363636]"}`}>
      {children}
      {dot && <i className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full" style={{ background: BLUE }} />}
      <span role="tooltip" className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black px-2 py-1 text-[12px] font-medium text-[#EDEDED] opacity-0 transition-opacity group-hover:opacity-100">{label}</span>
    </button>
  );
}