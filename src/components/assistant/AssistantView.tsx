"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { History, Plus, SquarePen } from "lucide-react";
import AnswerView from "./AnswerView";
import HistoryModal from "./HistoryModal";
import Dropdown from "../ui/Dropdown";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_ITEM, MENU_LABEL, MENU_PANEL } from "../Layout/menuStyles";
import { HL } from "../tasks/taskMarks";
import { get, post, toFailure } from "../../lib/api/api-client";

type Msg = { id: string; role: "user" | "assistant"; content: string; tools?: string[]; at: string };
const MUTED = "text-[#7F7A69]";

const TEMPLATES: Record<string, string[]> = {
  ADMIN: ["Give me a summary of the company today", "How many people do we have, by role and department?", "Which departments carry the most overdue work?", "What reports were exported recently, and by whom?", "Which projects are at risk and why?"],
  MANAGER: ["Summarize my team’s work this week", "Who on my team has the most overdue items?", "What is waiting for my approval?", "How are my projects doing?"],
  EMPLOYEE: ["What should I work on first today?", "Which of my items are overdue?", "What is waiting for approval?", "What meetings do I have coming up?"],
};

/* A custom send mark: a dot, a stem and a head */
const SendMark = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20.2v.01" /><path d="M12 15.5V6.5" /><path d="M7 11l5-5 5 5" />
  </svg>
);

const TOOL_LABEL: Record<string, string> = { dashboard: "Overview", search_tasks: "Tasks", people_summary: "People", list_people: "People", list_teams: "Teams", team_details: "Teams", list_departments: "Departments", department_details: "Departments", list_projects: "Projects", report_exports: "Reports", my_meetings: "Meetings" };

export default function AssistantView({ slug, chatId, meName, role }: { slug: string; chatId: string | null; meName: string; role: string | null | undefined }) {
  const router = useRouter();
  const r = role === "ADMIN" || role === "MANAGER" ? role : "EMPLOYEE";
  const [cid, setCid] = useState<string | null>(chatId);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(!!chatId);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState("brief");
  const [chart, setChart] = useState(false);
  const [history, setHistory] = useState(false);
  const plus = useDropdown();
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);

  const params = useSearchParams();
const asked = useRef(false);
useEffect(() => {
  const a = params.get("ask");
  if (!a || asked.current || chatId) return;
  asked.current = true;
  window.history.replaceState(null, "", `/${slug}/assistant`); // the question leaves the address bar
  send(a);
}, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!chatId) return;
    get<{ messages: Msg[] }>(`/api/assistant/chats/${chatId}`).then((c) => setMsgs(c.messages)).catch((e) => setLoadErr(toFailure(e).message)).finally(() => setLoading(false));
  }, [chatId]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs.length, sending]);
  useEffect(() => { const el = box.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; }, [text]);

  const send = async (override?: string, retry = false) => {
    const t = (override ?? text).trim();
    if (!t || sending) return;
    setError(null); setSending(true);
    if (!retry) setMsgs((m) => [...m, { id: `tmp-${Date.now()}`, role: "user", content: t, at: new Date().toISOString() }]);
    setText("");
    try {
      const res = await post<{ chatId: string; message: Msg }>("/api/assistant/ask", { chatId: cid, text: t, style: { detail, chart } });
      setMsgs((m) => [...m, res.message]);
      if (!cid) { setCid(res.chatId); window.history.replaceState(null, "", `/${slug}/assistant/${res.chatId}`); } // the address changes without reloading
    } catch (e) { setError(toFailure(e).message); }
    finally { setSending(false); }
  };

  const lastUser = [...msgs].reverse().find((m) => m.role === "user");
  const first = meName.split(" ")[0];
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const empty = !loading && !loadErr && msgs.length === 0;
  const scope = r === "ADMIN" ? "Whole company" : r === "MANAGER" ? "Your teams" : "Your work";

  const composer = (
    <div className="rounded-[20px] bg-[#2A2A2A] p-3 transition-shadow focus-within:ring-2 focus-within:ring-[#257DE0]">
      <textarea ref={box} value={text} onChange={(e) => setText(e.target.value)} rows={empty ? 3 : 1} maxLength={2000} aria-label="Ask a question"
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
        placeholder={empty ? "Ask about people, tasks, projects, teams or reports" : "Ask a follow-up"} className="block max-h-[200px] w-full resize-none bg-transparent px-3 pb-2 pt-2 text-[17px] leading-7 text-fg outline-none placeholder:text-[#7F7A69]" />
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <div ref={plus.ref} className="relative">
          <button type="button" onClick={() => plus.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={plus.open} aria-label="Starter questions" className="flex h-10 w-10 items-center justify-center rounded-xl text-[#B5B5B5] transition-colors hover:bg-[#3B3B3B] hover:text-fg"><Plus size={20} /></button>
          {plus.open && (
            <div role="menu" className={`absolute bottom-full left-0 z-30 mb-2 w-[360px] max-w-[88vw] ${MENU_PANEL}`}>
              <p className={MENU_LABEL}>Try asking</p>
              {TEMPLATES[r].map((q) => <button key={q} type="button" role="menuitem" onClick={() => { plus.setOpen(false); setText(q); box.current?.focus(); }} className={MENU_ITEM}><span className="truncate">{q}</span></button>)}
            </div>
          )}
        </div>
        <Dropdown label="Answer length" value={detail} onChange={setDetail} options={[{ v: "brief", l: "Brief answer" }, { v: "detailed", l: "Detailed answer" }]} />
        <button type="button" onClick={() => setChart((v) => !v)} aria-pressed={chart} className={`h-10 rounded-lg px-3.5 text-[14px] font-medium transition-colors hover:bg-[#303030] ${chart ? "text-fg" : "text-[#7F7A69]"}`} style={chart ? { background: "rgba(112,184,254,.16)" } : undefined}>Include a chart</button>
        <span className="flex-1" />
        <span className={`hidden text-[13px] sm:block ${MUTED}`}>Scope: {scope}</span>
        <button type="button" onClick={() => send()} disabled={!text.trim() || sending} aria-label="Send" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFEFEF] text-[#1F1F1F] transition-all hover:bg-[#D7D7D7] active:scale-95 disabled:opacity-35"><SendMark /></button>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-[calc(100dvh-52px)] flex-col">
      <div className="absolute right-4 top-3 z-20 flex items-center gap-1.5 md:right-8">
        {msgs.length > 0 && <button type="button" onClick={() => router.push(`/${slug}/assistant`)} className="btn-quiet"><SquarePen size={17} /> New chat</button>}
        <button type="button" onClick={() => setHistory(true)} className="btn-quiet"><History size={17} /> History</button>
      </div>

      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 pb-16">
          <div className="w-full max-w-[760px]">
            <h1 className="mb-2 text-[34px] font-semibold tracking-tight text-fg md:text-[40px]">{hello}, {first}</h1>
            <p className={`mb-8 text-[16px] ${MUTED}`}>Ask anything about your company’s work. Answers come only from data you are allowed to see.</p>
            {composer}
            <div className="mt-5 flex flex-wrap gap-2">{TEMPLATES[r].slice(0, 3).map((q) => <button key={q} type="button" onClick={() => send(q)} className="rounded-lg px-3.5 py-2 text-[14px] text-[#7F7A69] transition-colors hover:bg-[#303030] hover:text-fg">{q}</button>)}</div>
          </div>
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-14">
            <div className="mx-auto max-w-[760px]">
              {loading && <div className="space-y-4" aria-busy="true"><div className="h-12 w-2/3 animate-pulse rounded-xl bg-active" /><div className="h-40 animate-pulse rounded-xl bg-active/60" /></div>}
              {loadErr && <p className="py-20 text-center text-[16px] text-fg">{loadErr}</p>}
              {msgs.map((m) => m.role === "user" ? (
                <div key={m.id} className="mb-8 flex justify-end"><p className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-[#2A2A2A] px-5 py-3 text-[16px] leading-7 text-fg">{m.content}</p></div>
              ) : (
                <div key={m.id} className="mb-10">
                  <AnswerView text={m.content} />
                  {m.tools && m.tools.length > 0 && <p className={`mt-4 text-[12.5px] ${MUTED}`}>Based on: {Array.from(new Set(m.tools.map((t) => TOOL_LABEL[t] ?? t))).join(", ")}</p>}
                </div>
              ))}
              {sending && (
                <div className="mb-10 flex items-center gap-3 text-[15px] text-[#7F7A69]" role="status">
                  <span className="flex gap-1">{[0, 1, 2].map((i) => <i key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7F7A69]" style={{ animationDelay: `${i * 160}ms` }} />)}</span>Reading your data…
                </div>
              )}
              {error && (
                <div className="mb-8 flex flex-wrap items-center gap-4 text-[15px]" role="alert"><span style={{ color: HL.rose }}>{error}</span>
                  {lastUser && <button type="button" onClick={() => send(lastUser.content, true)} className="btn-quiet">Try again</button>}</div>
              )}
              <div ref={end} />
            </div>
          </div>
          <div className="shrink-0 px-5 pb-5"><div className="mx-auto max-w-[760px]">{composer}<p className={`mt-2 text-center text-[12.5px] ${MUTED}`}>Answers come from your ARGUS data. Check important numbers before you act.</p></div></div>
        </>
      )}

      {history && <HistoryModal currentId={cid} onClose={() => setHistory(false)} onOpen={(id) => { setHistory(false); router.push(`/${slug}/assistant/${id}`); }} onGone={() => router.push(`/${slug}/assistant`)} />}
    </div>
  );
}