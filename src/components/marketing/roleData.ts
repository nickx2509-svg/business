export type Tone = "blue" | "amber" | "rose" | "gray";
export type Step = { time: string; title: string; body: string; prompt: string; rows: { t: string; tag: string; c: Tone }[] };
export type Role = { id: string; label: string; line: string; sheet: string; steps: Step[] };

export const ROLES: Role[] = [
  { id: "everyone", label: "Everyone", line: "See the loop from start to finish.", sheet: "#EBCDBB", steps: [
    { time: "8 AM", title: "Start the day with a clear list", body: "ARGUS orders your work by what matters: overdue first, then evidence due, then what is due today.", prompt: "What should I work on first today?", rows: [{ t: "Inspect generator room", tag: "Overdue", c: "rose" }, { t: "Submit site photos", tag: "Evidence due", c: "amber" }, { t: "Vendor call", tag: "Due today", c: "blue" }] },
    { time: "12 PM", title: "Prove the work, not just report it", body: "Attach photos, documents or a note. Once submitted, the proof is locked.", prompt: "Add proof to the generator inspection", rows: [{ t: "panel-front.jpg", tag: "Uploaded", c: "blue" }, { t: "Reading: 82 percent", tag: "Note added", c: "gray" }, { t: "Submitted for approval", tag: "Pending", c: "amber" }] },
    { time: "4 PM", title: "Approved, and on the record", body: "A manager checks the proof and approves it. The decision and the person are recorded.", prompt: "Show what was approved today", rows: [{ t: "Monthly safety check", tag: "Approved", c: "blue" }, { t: "Fire extinguisher check", tag: "Approved", c: "blue" }, { t: "Lobby bulbs", tag: "Rework", c: "rose" }] },
  ] },
  { id: "admin", label: "Admin", line: "Run the whole company.", sheet: "#C9CAD9", steps: [
    { time: "8 AM", title: "See the whole company", body: "Delivery reliability, approval backlog and overdue work across every department.", prompt: "Summarize the company today", rows: [{ t: "Delivery reliability", tag: "92 percent", c: "blue" }, { t: "Approval backlog", tag: "6 waiting", c: "amber" }, { t: "Overdue exposure", tag: "4 items", c: "rose" }] },
    { time: "12 PM", title: "Close structure gaps", body: "Departments without a head and teams without a lead are listed so nobody is left unowned.", prompt: "Which teams have no lead?", rows: [{ t: "Night shift", tag: "No lead", c: "amber" }, { t: "Facilities", tag: "Led", c: "blue" }, { t: "Front office", tag: "No lead", c: "amber" }] },
    { time: "4 PM", title: "Export for the board", body: "Choose the columns and the period, then download Excel, PDF or Word. Every export is logged.", prompt: "Export this month's tasks to Excel", rows: [{ t: "Tasks, 30 days", tag: "XLSX", c: "blue" }, { t: "142 rows", tag: "Ready", c: "gray" }, { t: "Logged in audit", tag: "Recorded", c: "gray" }] },
  ] },
  { id: "manager", label: "Manager", line: "Lead a team and approve work.", sheet: "#BFD4C6", steps: [
    { time: "8 AM", title: "Clear your approval queue", body: "Everything waiting for you, oldest first, with a one-click approve.", prompt: "What is waiting for my approval?", rows: [{ t: "Generator inspection", tag: "Waiting 2 h", c: "amber" }, { t: "Vendor invoice", tag: "Waiting 1 day", c: "rose" }, { t: "Site audit photos", tag: "Waiting 30 min", c: "gray" }] },
    { time: "12 PM", title: "Lead from the numbers", body: "See who has capacity and who is overloaded before you assign the next task.", prompt: "Who on my team has the most overdue work?", rows: [{ t: "Rahul", tag: "3 overdue", c: "rose" }, { t: "Naman", tag: "1 overdue", c: "amber" }, { t: "Priya", tag: "On track", c: "blue" }] },
    { time: "4 PM", title: "Review proof on a call", body: "Start a review from the task. The proof sits next to the video, and the decision is recorded.", prompt: "Start a review call for the safety check", rows: [{ t: "Review call", tag: "Starts in 10 min", c: "blue" }, { t: "Proof: 4 photos", tag: "On screen", c: "gray" }, { t: "Decision", tag: "Approve or rework", c: "amber" }] },
  ] },
  { id: "employee", label: "Employee", line: "Know exactly what to do next.", sheet: "#D9D2B8", steps: [
    { time: "8 AM", title: "Know your first task", body: "A short list of the next things to do, ordered by what matters. Pin up to three.", prompt: "What are my priorities?", rows: [{ t: "Replace lobby bulbs", tag: "Overdue", c: "rose" }, { t: "Fire extinguisher check", tag: "Due today", c: "blue" }, { t: "Update site log", tag: "Up next", c: "gray" }] },
    { time: "12 PM", title: "Upload evidence from site", body: "Add photos or a note from your phone or desktop, then submit.", prompt: "Submit proof for the extinguisher check", rows: [{ t: "extinguisher-1.jpg", tag: "Uploaded", c: "blue" }, { t: "Pressure normal", tag: "Note added", c: "gray" }, { t: "Sent to your manager", tag: "Submitted", c: "amber" }] },
    { time: "4 PM", title: "See why it was sent back", body: "If changes are requested, the written reason is right on the task.", prompt: "Why was my task sent back?", rows: [{ t: "Photos are blurry", tag: "Reason", c: "rose" }, { t: "Retake the panel photo", tag: "Next step", c: "amber" }, { t: "Resume work", tag: "Available", c: "blue" }] },
  ] },
];

export const TONE: Record<Tone, string> = { blue: "#2F7FD0", amber: "#A9702F", rose: "#BB4A55", gray: "#6B675F" };