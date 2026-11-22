"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Laptop, Smartphone } from "lucide-react";
import { useViewPrefs } from "../Layout/viewPrefs";
import {
  Block, PageTitle, Pill, Row, SaveBar, Segmented, Select, Switch,
  btn, btnDanger, btnPrimary, input, useForm,
} from "./settingsUi";
import type { Ctx, Notify } from "./settingsConfig";

type P = { ctx: Ctx; notify: Notify };

const ROLE_LABEL = { ADMIN: "Admin", MANAGER: "Manager", EMPLOYEE: "Employee" } as const;

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी (Hindi)" },
  { value: "mr", label: "मराठी (Marathi)" },
];
export const TIMEZONES = [
  { value: "Asia/Kolkata", label: "India (GMT+5:30)" },
  { value: "Asia/Dubai", label: "Dubai (GMT+4)" },
  { value: "Asia/Singapore", label: "Singapore (GMT+8)" },
  { value: "Europe/London", label: "London" },
  { value: "America/New_York", label: "New York" },
  { value: "UTC", label: "UTC" },
];

/* ================================================================
   ACCOUNT
================================================================ */
const DEVICES = [
  { id: "1", name: "Chrome on Windows", place: "Mumbai, IN", signed: "31 Oct 2026", active: "Active now", current: true, mobile: false },
  { id: "2", name: "Android app", place: "Mumbai, IN", signed: "6 Sep 2026", active: "12 Nov 2026", current: false, mobile: true },
];

export function AccountSection({ ctx, notify }: P) {
  const f = useForm({
    fullName: ctx.name,
    display: ctx.name.trim().split(/\s+/)[0] || ctx.name,
    language: "en",
    timezone: "Asia/Kolkata",
  });
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const photoRef = useRef<string | null>(null);
  photoRef.current = photo;
  const picker = useRef<HTMLInputElement>(null);
  const [devices, setDevices] = useState(DEVICES);
  const [confirmAll, setConfirmAll] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => () => { if (photoRef.current) URL.revokeObjectURL(photoRef.current); }, []);

  const pickPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return notify("Use a PNG, JPEG or WebP image.");
    if (file.size > 10 * 1024 * 1024) return notify("The image is larger than 10 MB.");
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
    notify("Photo updated (preview only)");
  };

  const save = () => {
    const n = f.v.fullName.trim();
    if (n.length < 2 || n.length > 60) return setError("Enter your full name (2 to 60 characters).");
    if (f.v.display.trim().length < 1) return setError("Enter the name people should see.");
    setError(null);
    f.save();
    notify("Profile saved");
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(ctx.slug);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div>
      <PageTitle title="Account" desc="How you appear to your team, and where you are signed in." />

      <Block title="Profile">
        <Row label="Profile photo" desc="PNG, JPEG or WebP, up to 10 MB.">
          <div className="flex items-center gap-3">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-active text-[22px] font-medium text-fg">
                {(Array.from(ctx.name.trim())[0] ?? "?").toUpperCase()}
              </span>
            )}
            <button type="button" onClick={() => picker.current?.click()} className={btn}>Upload</button>
            {photo && (
              <button type="button" onClick={() => { URL.revokeObjectURL(photo); setPhoto(null); }} className={btn}>Remove</button>
            )}
            <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
              onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
        </Row>

        <Row label="Full name">
          <input aria-label="Full name" value={f.v.fullName} onChange={(e) => { f.set("fullName", e.target.value); setError(null); }} maxLength={60} className={`${input} w-[260px]`} />
        </Row>
        <Row label="Name shown to others" desc="Used in messages, mentions and greetings.">
          <input aria-label="Display name" value={f.v.display} onChange={(e) => { f.set("display", e.target.value); setError(null); }} maxLength={40} className={`${input} w-[260px]`} />
        </Row>
        <Row label="Email" desc="You sign in with this address. Ask an admin to change it.">
          <input aria-label="Email" value={ctx.email} readOnly className={`${input} w-[260px] opacity-70`} />
        </Row>
        <Row label="Role" desc="Only an admin can change roles."><Pill>{ROLE_LABEL[ctx.role]}</Pill></Row>
        <Row label="Position" desc="Set by an admin on the People page.">
          <span className="text-[15px] text-fg-secondary">{ctx.jobTitle || "Not set"}</span>
        </Row>
        <Row label="Workspace address">
          <button type="button" onClick={copyId} className="flex items-center gap-2 text-[15px] text-fg-secondary transition-colors duration-100 hover:text-fg">
            {ctx.slug} <Copy size={14} strokeWidth={1.7} /> {copied && <span className="text-[13px]">Copied</span>}
          </button>
        </Row>
        <Row label="Language"><Select label="Language" value={f.v.language} onChange={(v) => f.set("language", v)} options={LANGUAGES} /></Row>
        <Row label="Time zone"><Select label="Time zone" value={f.v.timezone} onChange={(v) => f.set("timezone", v)} options={TIMEZONES} /></Row>
        {error && <p role="alert" className="pt-3 text-[14px] text-danger">{error}</p>}
      </Block>

      <Block title="Where you are signed in">
        <div className="mt-2 overflow-hidden rounded-xl border border-line">
          <ul className="divide-y divide-line">
            {devices.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3.5">
                {d.mobile ? <Smartphone size={18} strokeWidth={1.5} className="text-fg-muted" /> : <Laptop size={18} strokeWidth={1.5} className="text-fg-muted" />}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[15px] text-fg">
                    {d.name} {d.current && <Pill>This device</Pill>}
                  </span>
                  <span className="block text-[13.5px] text-fg-muted">{d.place} · Signed in {d.signed} · {d.active}</span>
                </span>
                {!d.current && (
                  <button type="button" onClick={() => { setDevices((l) => l.filter((x) => x.id !== d.id)); notify("Device signed out"); }} className={btn}>
                    Sign out
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          {confirmAll ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[14.5px] text-fg-secondary">Sign out everywhere, including this device?</p>
              <button type="button" onClick={() => setConfirmAll(false)} className={btn}>Cancel</button>
              <button type="button" onClick={() => { setConfirmAll(false); notify("Signed out of all devices (demo)"); }} className={btnDanger}>Sign out everywhere</button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmAll(true)} className={btn}>Sign out of all devices</button>
          )}
        </div>
      </Block>

      <SaveBar dirty={f.dirty} onSave={save} onReset={() => { f.reset(); setError(null); }} />
    </div>
  );
}

/* ================================================================
   APPEARANCE
================================================================ */
type Theme = "light" | "dark" | "system";
const THEME_KEY = "argus-theme";

function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function AppearanceSection({ notify }: P) {
  const { prefs, toggle } = useViewPrefs();
  const [theme, setTheme] = useState<Theme>("system");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hour24, setHour24] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem(THEME_KEY) as Theme | null;
      if (t) setTheme(t);
      setSidebarOpen(localStorage.getItem("argus-sidebar-pinned") !== "0");
      setHour24(localStorage.getItem("argus-hour24") === "1");
    } catch {}
  }, []);

  const chooseTheme = (t: Theme) => {
    setTheme(t);
    try { localStorage.setItem(THEME_KEY, t); } catch {}
    applyTheme(t);
  };

  const cards: { id: Theme; label: string; light: string; dark: string }[] = [
    { id: "light", label: "Light", light: "#FDFDFC", dark: "#FDFDFC" },
    { id: "dark", label: "Dark", light: "#191917", dark: "#191917" },
    { id: "system", label: "System", light: "#FDFDFC", dark: "#191917" },
  ];

  return (
    <div>
      <PageTitle title="Appearance" desc="These choices are saved on this device only." />

      <Block title="Theme">
        <div role="radiogroup" aria-label="Theme" className="mt-3 grid max-w-xl grid-cols-3 gap-3">
          {cards.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={theme === c.id} onClick={() => chooseTheme(c.id)}
              className={`rounded-xl border p-2.5 text-left transition-colors duration-100 ${theme === c.id ? "border-fg" : "border-line hover:border-line-strong"}`}>
              <span className="flex h-16 overflow-hidden rounded-lg border border-line">
                <span className="flex-1" style={{ background: c.light }} />
                <span className="flex-1" style={{ background: c.dark }} />
              </span>
              <span className="mt-2 block text-[15px] text-fg">{c.label}</span>
            </button>
          ))}
        </div>
      </Block>

      <Block title="Layout">
        <Row label="Compact mode" desc="Tighter spacing so more rows fit on screen.">
          <Switch label="Compact mode" on={prefs.compact} onChange={() => toggle("compact")} />
        </Row>
        <Row label="Full width pages" desc="Let pages stretch edge to edge on big screens.">
          <Switch label="Full width" on={prefs.wide} onChange={() => toggle("wide")} />
        </Row>
        <Row label="Open the sidebar when ARGUS starts" desc="Applies the next time you load the app.">
          <Switch label="Open sidebar on start" on={sidebarOpen} onChange={(v) => {
            setSidebarOpen(v);
            try { localStorage.setItem("argus-sidebar-pinned", v ? "1" : "0"); } catch {}
            notify(v ? "The sidebar will start open" : "The sidebar will start closed");
          }} />
        </Row>
        <Row label="Sidebar width" desc="Drag the sidebar border to resize it. Reset it here.">
          <button type="button" onClick={() => { try { localStorage.removeItem("argus-sidebar-w"); } catch {} notify("Sidebar width reset. Refresh to see it."); }} className={btn}>Reset width</button>
        </Row>
      </Block>

      <Block title="Dates and times">
        <Row label="24-hour clock">
          <Switch label="24-hour clock" on={hour24} onChange={(v) => {
            setHour24(v);
            try { localStorage.setItem("argus-hour24", v ? "1" : "0"); } catch {}
            notify(v ? "Using the 24-hour clock" : "Using the 12-hour clock");
          }} />
        </Row>
      </Block>
    </div>
  );
}

/* ================================================================
   NOTIFICATIONS (events depend on the role)
================================================================ */
type EventDef = { id: string; label: string; desc: string; roles: ("ADMIN" | "MANAGER" | "EMPLOYEE")[]; email: boolean };

const EVENTS: EventDef[] = [
  { id: "assigned", label: "A task is assigned to me", desc: "Includes tasks reassigned to you.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: true },
  { id: "result", label: "My proof is verified or sent back", desc: "You always see the written reason when changes are requested.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: true },
  { id: "due", label: "A task of mine is due soon or overdue", desc: "One reminder the day before, and one when it is late.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: false },
  { id: "dm", label: "Direct messages", desc: "New messages in your one-to-one chats.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: false },
  { id: "mention", label: "Replies and group messages", desc: "Replies to you and activity in your groups.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: false },
  { id: "broadcast", label: "Broadcasts", desc: "Company and team announcements.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: true },
  { id: "meeting", label: "Meeting invites and reminders", desc: "Ten minutes before a meeting starts.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: true },
  { id: "review", label: "Proof is waiting for my review", desc: "When someone submits proof you can verify.", roles: ["ADMIN", "MANAGER"], email: true },
  { id: "late", label: "A task in my team is overdue", desc: "So you can step in early.", roles: ["ADMIN", "MANAGER"], email: false },
  { id: "joined", label: "An invite is accepted", desc: "When a person you invited joins.", roles: ["ADMIN", "MANAGER"], email: false },
  { id: "seats", label: "Seats are almost full", desc: "Before you can no longer invite people.", roles: ["ADMIN"], email: true },
  { id: "login", label: "New sign-in to my account", desc: "A security alert for unfamiliar devices.", roles: ["ADMIN", "MANAGER", "EMPLOYEE"], email: true },
];

export function NotificationsSection({ ctx, notify }: P) {
  const events = EVENTS.filter((e) => e.roles.includes(ctx.role));
  const [state, setState] = useState<Record<string, { app: boolean; email: boolean }>>(() =>
    Object.fromEntries(EVENTS.map((e) => [e.id, { app: true, email: e.email }])),
  );
  const [quiet, setQuiet] = useState(false);
  const [from, setFrom] = useState("20:00");
  const [to, setTo] = useState("08:00");
  const [digest, setDigest] = useState("off");

  const flip = (id: string, ch: "app" | "email", v: boolean) => {
    if (id === "login" && ch === "app" && !v) return notify("Security alerts always show in the app.");
    setState((s) => ({ ...s, [id]: { ...s[id], [ch]: v } }));
  };

  return (
    <div>
      <PageTitle title="Notifications" desc="Choose what reaches you, and where." />

      <Block title="When something happens">
        <div className="mt-2 overflow-hidden rounded-xl border border-line">
          <div className="flex items-center gap-4 border-b border-line bg-inset/50 px-4 py-2.5 text-[13.5px] text-fg-muted">
            <span className="flex-1">Event</span>
            <span className="w-14 text-center">In app</span>
            <span className="w-14 text-center">Email</span>
          </div>
          <ul className="divide-y divide-line">
            {events.map((e) => (
              <li key={e.id} className="flex items-center gap-4 px-4 py-3.5">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] text-fg">{e.label}</span>
                  <span className="block text-[13.5px] leading-5 text-fg-muted">{e.desc}</span>
                </span>
                <span className="flex w-14 justify-center"><Switch label={`${e.label}, in app`} on={state[e.id].app} onChange={(v) => flip(e.id, "app", v)} /></span>
                <span className="flex w-14 justify-center"><Switch label={`${e.label}, email`} on={state[e.id].email} onChange={(v) => flip(e.id, "email", v)} /></span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-2 text-[13px] text-fg-muted">Email delivery is not connected yet. Your choices are kept for when it is.</p>
      </Block>

      <Block title="Quiet hours">
        <Row label="Pause notifications at night" desc="Messages and reminders wait until quiet hours end. Security alerts still arrive.">
          <Switch label="Quiet hours" on={quiet} onChange={setQuiet} />
        </Row>
        {quiet && (
          <Row label="Quiet from and to">
            <div className="flex items-center gap-2">
              <input type="time" aria-label="Quiet hours start" value={from} onChange={(e) => setFrom(e.target.value)} className={`${input} w-[130px]`} />
              <span className="text-fg-muted">to</span>
              <input type="time" aria-label="Quiet hours end" value={to} onChange={(e) => setTo(e.target.value)} className={`${input} w-[130px]`} />
            </div>
          </Row>
        )}
        <Row label="Summary email" desc="One email instead of many.">
          <Select label="Summary email" value={digest} onChange={setDigest} options={[
            { value: "off", label: "Off" }, { value: "daily", label: "Every morning" }, { value: "weekly", label: "Every Monday" },
          ]} />
        </Row>
      </Block>
    </div>
  );
}

/* ================================================================
   WORK PREFERENCES
================================================================ */
export function WorkSection({ ctx, notify }: P) {
  const staff = ctx.role !== "EMPLOYEE";
  const f = useForm({
    focus: "45",
    landing: "home",
    tasksTab: "all",
    proofReminder: true,
    autoFocus: false,
  });

  return (
    <div>
      <PageTitle title="Work preferences" desc="Defaults for how you plan and do your work." />

      <Block title="Focus">
        <Row label="Default focus length" desc="Used when you start focus on a task.">
          <Select label="Focus length" value={f.v.focus} onChange={(v) => f.set("focus", v)} options={[
            { value: "25", label: "25 minutes" }, { value: "45", label: "45 minutes" }, { value: "60", label: "1 hour" }, { value: "90", label: "90 minutes" },
          ]} />
        </Row>
        <Row label="Start focus when I commit to a task" desc="Skips the extra click for tasks you start right away.">
          <Switch label="Start focus on commit" on={f.v.autoFocus} onChange={(v) => f.set("autoFocus", v)} />
        </Row>
        <Row label="Remind me to add proof when focus ends" desc="Only for tasks that need proof.">
          <Switch label="Proof reminder" on={f.v.proofReminder} onChange={(v) => f.set("proofReminder", v)} />
        </Row>
      </Block>

      <Block title="Where ARGUS opens">
        <Row label="Start page">
          <Select label="Start page" value={f.v.landing} onChange={(v) => f.set("landing", v)} options={[
            { value: "home", label: "Home" }, { value: "tasks", label: "Tasks" }, { value: "messenger", label: "Messenger" },
          ]} />
        </Row>
        <Row label="Tasks page opens on">
          <Select label="Tasks tab" value={f.v.tasksTab} onChange={(v) => f.set("tasksTab", v)} options={[
            { value: "all", label: "All" },
            ...(staff ? [{ value: "mine", label: "My tasks" }, { value: "review", label: "To verify" }] : []),
            { value: "overdue", label: "Overdue" },
          ]} />
        </Row>
      </Block>

      <SaveBar dirty={f.dirty} onSave={() => { f.save(); notify("Preferences saved"); }} onReset={f.reset} />
    </div>
  );
}

/* ================================================================
   SECURITY
================================================================ */
export function SecuritySection({ notify }: P) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const change = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return setError("Enter your current password.");
    if (next.length < 8 || next.length > 72) return setError("The new password must be 8 to 72 characters.");
    if (next === current) return setError("Choose a password you have not used just now.");
    if (next !== confirm) return setError("The new passwords do not match.");
    setError(null);
    setCurrent(""); setNext(""); setConfirm("");
    notify("Password changed (demo)");
  };

  return (
    <div>
      <PageTitle title="Security" desc="Keep your account safe, and see how your data is handled." />

      <Block title="Password">
        <form onSubmit={change} noValidate className="mt-3 max-w-md space-y-4">
          {[
            { id: "pw-c", label: "Current password", v: current, set: setCurrent, ac: "current-password" },
            { id: "pw-n", label: "New password", v: next, set: setNext, ac: "new-password" },
            { id: "pw-f", label: "Confirm new password", v: confirm, set: setConfirm, ac: "new-password" },
          ].map((x) => (
            <div key={x.id}>
              <label htmlFor={x.id} className="mb-1.5 block text-[14.5px] text-fg-secondary">{x.label}</label>
              <input id={x.id} type="password" value={x.v} autoComplete={x.ac} onChange={(e) => { x.set(e.target.value); setError(null); }} className={input} />
            </div>
          ))}
          {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
          <button type="submit" className={btnPrimary}>Change password</button>
        </form>
      </Block>

      <Block title="Two-step sign-in">
        <Row label="Authenticator app" desc="Ask for a code from your phone when you sign in.">
          <button type="button" disabled className={btn}>Coming soon</button>
        </Row>
      </Block>

      <Block title="Privacy">
        <div className="mt-3 rounded-xl border border-line bg-inset/40 px-4 py-3.5 text-[14.5px] leading-6 text-fg-secondary">
          Private messages stay private. Admins cannot read other people&rsquo;s direct messages. Tasks, proof and meeting notes are visible only to the people involved and to the managers and admins responsible for them.
        </div>
        <Row label="Download my data" desc="A copy of your profile, tasks and messages.">
          <button type="button" onClick={() => notify("Request received (demo)")} className={btn}>Request download</button>
        </Row>
      </Block>
    </div>
  );
}