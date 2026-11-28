"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageSquare } from "lucide-react";
import ConversationList from "./ConversationList";
import Thread from "./Thread";
import InfoPanel from "./InfoPanel";
import { BroadcastModal, NewDmModal, NewGroupModal } from "./MessengerModals";
import { chatApi, useConvDetail, useMessenger, type Audience, type Person } from "../../hook/messenger/useMessenger";
import { toFailure } from "../../lib/api/api-client";

type Props = { slug: string; meId: string; meName: string };

export default function MessengerView({ slug, meId, meName }: Props) {
  const params = useSearchParams();
  const m = useMessenger(meId, meName);
  const detail = useConvDetail(m.activeId, m.detailTick);
  const [people, setPeople] = useState<Person[]>([]);
  const [audiences, setAudiences] = useState<Audience[]>([]);
  const [query, setQuery] = useState("");
  const [infoOpen, setInfoOpen] = useState(false);
  const [mobileThread, setMobileThread] = useState(false);
  const [modal, setModal] = useState<null | "dm" | "group" | "broadcast">(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => { chatApi.people().then((r) => { setPeople(r.people); setAudiences(r.audiences); }).catch(() => undefined); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  /* open the conversation from ?c=, or the first unread one on a wide screen */
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (started || m.loading) return;
    setStarted(true);
    const want = params.get("c");
    const pick = m.convs.find((c) => c.id === want) ?? (window.matchMedia("(min-width: 768px)").matches ? m.convs.find((c) => c.unread > 0) ?? m.convs[0] : undefined);
    if (pick) { m.open(pick.id); setMobileThread(!!want); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.loading, started]);

  const nameOf = useMemo(() => { const map = new Map(people.map((p) => [p.id, p.name])); map.set(meId, "You"); return (id: string) => map.get(id) ?? "Someone"; }, [people, meId]);
  const select = (id: string) => { m.open(id); setMobileThread(true); window.history.replaceState(null, "", `?c=${id}`); };
  const guard = (fn: () => Promise<unknown>) => async () => { try { await fn(); } catch (e) { setToast(toFailure(e).message); } };
  const active = m.convs.find((c) => c.id === m.activeId);
  const canBroadcast = audiences.length > 0;

  return (
    <div className="flex h-[calc(100dvh-52px)] min-h-[480px] border-t border-[var(--line)] bg-[var(--app-bg)] font-semibold">
      <aside className={`${mobileThread ? "hidden md:flex" : "flex"} w-full shrink-0 flex-col border-r border-[var(--line)] bg-[var(--sidebar)] md:w-[380px]`}>
        {m.error && (
          <div role="alert" className="mx-4 mb-2 mt-4 rounded-xl border border-[var(--danger-soft)] bg-[var(--danger-soft)] px-4 py-3 text-[13.5px] font-bold text-[var(--danger)] shadow-xs">
            {m.error}
            <button type="button" onClick={m.reload} className="ml-2 underline underline-offset-2">Retry</button>
          </div>
        )}
        <ConversationList convs={m.convs} activeId={m.activeId} loading={m.loading} query={query} onQuery={setQuery} onSelect={select} onNew={setModal} canBroadcast={canBroadcast} live={m.status === "live"} />
      </aside>

      <main className={`${mobileThread ? "flex" : "hidden md:flex"} min-w-0 flex-1 bg-[var(--surface)]`}>
        {m.activeId && detail ? (
          <Thread key={detail.id} detail={detail} thread={m.threads[detail.id]} meId={meId} nameOf={nameOf} online={!!active?.online}
            draft={drafts[detail.id] ?? ""} onDraft={(t) => setDrafts((d) => ({ ...d, [detail.id]: t }))}
            infoOpen={infoOpen} onInfo={() => setInfoOpen((v) => !v)} onBack={() => setMobileThread(false)}
            onLoadOlder={() => { const first = m.threads[detail.id]?.msgs.find((x) => !x.pending); if (first) m.loadOlder(detail.id, first.seq); }}
            onRetry={() => m.retryThread(detail.id)}
            notify={setToast}
            send={(t, f, r, a) => m.send(detail.id, t, f, r, a)} retry={m.retry} discard={m.discard}
            edit={m.edit} remove={m.remove} react={m.react} acknowledge={m.acknowledge} />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--inset)] text-[var(--fg-muted)] shadow-xs">
              <MessageSquare size={28} strokeWidth={2.2} />
            </div>
            <div>
              <p className="text-[18px] font-extrabold tracking-tight text-[var(--fg)]">{m.activeId ? "Loading conversation…" : "No conversation selected"}</p>
              <p className="mt-1 text-[13.5px] font-medium text-[var(--fg-muted)]">Choose a chat from the sidebar, or start a new direct message or group.</p>
            </div>
          </div>
        )}
      </main>

      {detail && infoOpen && (
        <InfoPanel slug={slug} detail={detail} meId={meId} people={people} notify={setToast} onClose={() => setInfoOpen(false)}
          onPrefs={(b) => guard(() => m.setPrefs(detail.id, b))()} onChanged={() => { m.bumpDetail(); m.reload(); }}
          onGone={() => { m.open(null); setInfoOpen(false); setMobileThread(false); m.reload(); }} />
      )}

      {modal === "dm" && <NewDmModal people={people} onClose={() => setModal(null)} onPick={async (id) => { await m.startDm(id); setMobileThread(true); }} />}
      {modal === "group" && <NewGroupModal people={people.filter((p) => p.id !== meId)} onClose={() => setModal(null)} onCreate={async (b) => { await m.makeGroup(b); setMobileThread(true); setToast("Group created"); }} />}
      {modal === "broadcast" && <BroadcastModal audiences={audiences} onClose={() => setModal(null)} onSend={async (b) => { await m.sendBroadcast(b); setMobileThread(true); setToast("Broadcast sent"); }} />}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2.5 text-[14px] font-bold text-[var(--fg)] shadow-pop flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}