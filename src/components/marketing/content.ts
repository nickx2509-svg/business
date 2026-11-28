export type Block = { h: string; p: string; bullets?: string[]; steps?: string[]; note?: string };
export type Page = { slug: string; title: string; lead: string; group: string; planned?: boolean; blocks: Block[] };
export type Section = { key: string; label: string; lead: string; pages: Page[] };

const PRODUCT: Section = {
  key: "product", label: "Product", lead: "Everything a team needs to assign work, prove it and keep a record.",
  pages: [
    { slug: "tasks-and-proof", title: "Tasks and proof", group: "Work", lead: "Every task ends with evidence that a person has checked.", blocks: [
      { h: "Evidence, not ticks", p: "A task moves from queued to planned, in progress, evidence due, pending approval and approved. When proof is required, the assignee uploads it, and __it locks the moment it is submitted__, so it cannot be swapped later." },
      { h: "Work material in, proof out", p: "Managers attach the drawings, photos and documents that explain the job. The assignee attaches proof back.", bullets: ["Photos, PDF, Word, Excel, PowerPoint, audio and notes", "Files up to 10 MB, __private by default__", "__A person cannot approve their own task__"] },
      { h: "Do first", p: "Assignees can pin up to three tasks to do first. Pinned tasks sort to the top of their own list." },
    ] },
    { slug: "projects", title: "Projects", group: "Work", lead: "Goals and deadlines, with progress counted from real tasks.", blocks: [
      { h: "Progress nobody types in", p: "Completion is __calculated from the tasks inside the project__. Health changes the moment work falls behind the calendar." },
      { h: "A timeline you can read", p: "Each project is a bar with the finished part filled in and a line for today. Pin the projects you watch and they appear in your sidebar." },
    ] },
    { slug: "teams-and-people", title: "Teams and people", group: "Work", lead: "Model how your company really works.", blocks: [
      { h: "Departments, teams and roles", p: "Departments have heads, teams have leads, and people have a role. When a manager is demoted, ARGUS __shows what they lead before it applies the change__ and hands their projects to you." },
      { h: "Safe by design", p: "The last admin and your own role are locked. Invites are single-use, they expire, and they respect your seat limit." },
    ] },
    { slug: "messenger", title: "Messenger", group: "Communicate", lead: "Chat where the work is.", blocks: [
      { h: "Messages, groups and broadcasts", p: "Direct messages and groups are visible only to their members. Broadcasts reach everyone, a department or a team, and __can ask each person to acknowledge__." },
      { h: "Private means private", p: "__Admins cannot read other people's direct messages.__ Membership is required for everything, and chat links use random keys that cannot be guessed." },
    ] },
    { slug: "meetings", title: "Meetings", group: "Communicate", lead: "Calls tied to the task they are about.", blocks: [
      { h: "Review proof on a call", p: "Start a verification review from a task. The proof sits next to the video, and Approve or Request changes uses __the same rules as the Tasks page__." },
      { h: "Action items become tasks", p: "Write them during the call. Afterwards the host turns them into real tasks for the right people." },
    ] },
    { slug: "reports", title: "Reports", group: "Insight", lead: "Exports you can hand to anyone.", blocks: [
      { h: "Excel, PDF, Word and CSV", p: "Choose the report, the dates, the scope and the columns. Each role sees only what its access allows, and __every export is logged__." },
    ] },
    { slug: "assistant", title: "ARGUS Assistant", group: "Insight", lead: "Ask about your company and get answers from your own data.", blocks: [
      { h: "Answers within your access", p: "The assistant reads through the same limits as the app. An employee gets answers about their own work, a manager about their teams, an admin about the company. It is __read-only__, and it __cannot read private messages__." },
    ] },
    { slug: "home-dashboards", title: "Role-based Home", group: "Insight", lead: "A different Home for every role.", blocks: [
      { h: "Built around what you do next", p: "Employees see priorities. Managers see approvals and team capacity. Admins see the company. Every person can reorder or hide sections." },
    ] },
  ],
};

const ENTERPRISE: Section = {
  key: "enterprise", label: "Enterprise", lead: "Controls that let a company trust the record.",
  pages: [
    { slug: "overview", title: "Overview", group: "Start", lead: "What ARGUS gives a company that has to prove its work.", blocks: [
      { h: "Who it is for", p: "Companies where work happens away from a desk: facilities, construction, logistics, hospitality, healthcare and field services. In these teams, __a status update is not enough. Someone must see evidence.__" },
      { h: "What you get", p: "Every task has an owner, a due date and, when needed, required proof. A person who is not the assignee approves it, and the decision is recorded.", bullets: ["Role-based access for admins, managers and employees", "__Company-level isolation__ of every record", "Exports in Excel, PDF, Word and CSV, each one logged", "An assistant that answers from your own data within each person's access"] },
    ] },
    { slug: "security", title: "Security", group: "Protect", lead: "Rules enforced where the data lives.", blocks: [
      { h: "Checked on every request", p: "The interface hides buttons, but hiding is not protection. __Each request is verified on the server__ against the signed-in person, their company and their role.", bullets: ["Every query is limited to the caller's company", "A record that belongs to someone else returns not found, not forbidden", "Role is read from the database, so a demotion takes effect on the next action"] },
      { h: "Sign-in", p: "Passwords are hashed with Argon2id. Email codes are six digits, stored hashed, single-use, limited to five attempts and one resend a minute. Google sign-in uses state, nonce and PKCE." },
      { h: "Files", p: "Uploads are checked by their contents, not their extension. They are limited to 10 MB, stored privately, and served only after an access check." },
    ] },
    { slug: "roles-and-permissions", title: "Roles and permissions", group: "Protect", lead: "Admin, manager and employee, with clear limits.", blocks: [
      { h: "The three roles", p: "Admins run the company. Managers lead teams, assign work and approve proof. Employees do the work and submit proof." },
      { h: "What each can do", p: "A summary of the rules the server enforces.", bullets: ["Employees see their own tasks, projects they belong to and their own report data", "Managers see their team's work and the tasks they created, and approve proof from others", "Admins see everything in the company", "__Nobody can approve their own task__", "__Nobody can read another person's direct messages, including admins__"] },
      { h: "Changing a role safely", p: "When an admin demotes a manager, ARGUS lists the teams they lead, the departments they head and the projects they own __before applying the change__. Granting Admin needs an explicit confirmation, and the last admin cannot be demoted.", note: "You cannot change your own role." },
    ] },
    { slug: "audit-and-exports", title: "Audit and exports", group: "Control", lead: "Answer who approved this.", blocks: [
      { h: "What is recorded", p: "Task history keeps who changed what and when, including each approval and each request for changes. Proof files are locked once submitted. __Every report export records who exported which report, in which format and how many rows.__" },
      { h: "Exports", p: "Reports export to Excel, PDF, Word and CSV, up to 5,000 rows per file. Spreadsheet formulas in exported text are neutralised so a malicious cell cannot run when someone opens the file." },
    ] },
    { slug: "admin-controls", title: "Admin controls", group: "Control", lead: "People, seats and plan in one place.", blocks: [
      { h: "People", p: "Invite by email with an expiring single-use link. Deactivating a person __ends their access at once__ and keeps their history. Seat counts include pending invites." },
      { h: "Structure", p: "Home lists any department without a head and any team without a lead, so nothing is left unowned." },
      { h: "Plan and billing", p: "Only admins can change the plan. The plan changes only when the payment provider confirms it, never from the browser." },
    ] },
    { slug: "data-handling", title: "Data handling", group: "Control", lead: "What we store, and what leaves the system.", blocks: [
      { h: "What we store", p: "Your people, tasks, projects, messages, files and logs, each tied to your company. Notifications delete themselves after 90 days." },
      { h: "The assistant", p: "When someone asks the assistant a question, the question and the data the tools return for it are sent to the AI provider you configure. The assistant is read-only and sees only what that person may see.", note: "Check your AI provider's data-retention terms before enterprise use." },
      { h: "Payments", p: "Card and wallet details go directly to the payment provider. __ARGUS never sees or stores them.__" },
    ] },
    { slug: "compliance", title: "Compliance", group: "Control", planned: true, lead: "Certifications and legal documents.", blocks: [
      { h: "Where we are", p: "ARGUS __does not currently hold third-party security certifications__, and we do not claim any. A terms of service, privacy policy and data processing agreement are being prepared. Contact sales for the current status before you sign." },
    ] },
    { slug: "single-sign-on", title: "Single sign-on", group: "Control", planned: true, lead: "SAML and SCIM for large organisations.", blocks: [
      { h: "On the roadmap", p: "Single sign-on and automatic user provisioning are __planned and not available yet__. If they are a requirement, tell us when you contact sales." },
    ] },
  ],
};

const DEVELOPERS: Section = {
  key: "developers", label: "Developers", lead: "How ARGUS is built, and what is coming for integrations.",
  pages: [
    { slug: "overview", title: "Overview", group: "Start", lead: "The architecture in one page.", blocks: [
      { h: "Shape of the system", p: "A Next.js application with a MongoDB database. Pages talk to JSON routes under /api. A separate realtime server delivers live updates, and video calls run through a media server.", note: "This describes internals. __There is no public, versioned API yet__, and these details can change." },
    ] },
    { slug: "authentication", title: "Authentication", group: "Build", lead: "Sessions, tokens and sign-in methods.", blocks: [
      { h: "Two tokens", p: "A 15-minute access token and a rotating 30-day refresh token. Refresh tokens are stored hashed, and __presenting an old one ends that whole sign-in family__, which catches stolen tokens.", bullets: ["Web: HttpOnly cookies, plus a CSRF token and an origin check on every change", "Mobile: bearer token in secure storage, sent with a client header", "Passwords: Argon2id, with an upgrade path from older hashes"] },
      { h: "Email codes and Google", p: "Codes are six digits, stored hashed, single-use and limited by attempts and resend time. Google sign-in uses state, nonce and PKCE." },
    ] },
    { slug: "access-control", title: "Access control", group: "Build", lead: "One gate: role and company on every route.", blocks: [
      { h: "The gate", p: "Every route starts by resolving the caller and reading their current role and company from the database. Services then apply a scope, so __lists, search, reports, Home and the assistant all share the same visibility rules__ and no feature can see more than the Tasks page would." },
    ] },
    { slug: "responses-and-errors", title: "Responses and errors", group: "Build", lead: "A consistent shape.", blocks: [
      { h: "Shape", p: "Successful calls return a success flag and a data object. Failures return a false flag and an error with a code, a readable message and optional per-field messages. In production, unexpected failures show a generic message." },
    ] },
    { slug: "files-and-limits", title: "Files and limits", group: "Build", lead: "What is accepted and how fast.", blocks: [
      { h: "Uploads", p: "Maximum 10 MB per file, 20 files per task and 5 per message. The type is detected from the contents.", bullets: ["Messages: 60 per minute", "Uploads: 30 per minute", "Search: 60 per minute", "Assistant: 12 per minute and 150 per day"] },
      { h: "Rate limiting", p: "Limits are kept in memory today, so they reset when the server restarts and apply per server. __Running several servers needs a shared store.__" },
    ] },
    { slug: "realtime", title: "Realtime", group: "Build", lead: "Live updates without polling.", blocks: [
      { h: "How it works", p: "The server __saves first and publishes second__, to per-user rooms on a separate realtime server, so a lost event never loses data. Browsers connect with a short-lived signed ticket, and after a reconnect the app reloads what it missed." },
    ] },
    { slug: "api", title: "Public API", group: "Roadmap", planned: true, lead: "Tasks, people and reports over HTTP.", blocks: [
      { h: "Planned", p: "A documented, versioned API with keys and scopes is __planned__. Tell us what you want to connect." },
    ] },
    { slug: "webhooks", title: "Webhooks", group: "Roadmap", planned: true, lead: "Events when work changes.", blocks: [
      { h: "Planned", p: "Signed webhooks for assigned, submitted, approved and overdue events are __planned__." },
    ] },
  ],
};

const RESOURCES: Section = {
  key: "resources", label: "Resources", lead: "Guides, reference and answers.",
  pages: [
    { slug: "getting-started", title: "Getting started", group: "Guides", lead: "From sign-up to the first approved task.", blocks: [
      { h: "Set up your workspace", p: "The Getting started list on Home ticks itself off as you go.", steps: ["Create your account and name the workspace", "Create a department and a team", "Invite people by email and pick their role", "Assign the first task, and turn on proof if the work needs evidence", "Approve the first submission from your Home page"] },
    ] },
    { slug: "tasks-guide", title: "Working with tasks", group: "Guides", lead: "The life of a task.", blocks: [
      { h: "Stages", p: "Queued, planned, in progress, evidence due, pending approval and approved, with rework as a loop. __Tasks you assign to yourself skip approval.__" },
      { h: "Doing it well", p: "Write what done looks like in the description, attach the drawing or photo that explains the job, and require proof when someone else must be able to check it." },
    ] },
    { slug: "approvals-guide", title: "Approving work", group: "Guides", lead: "For managers and admins.", blocks: [
      { h: "A good review", p: "Open the proof, compare it with the description, then approve, or send it back with a written reason. __The reason is what the employee sees, so be specific.__" },
    ] },
    { slug: "projects-guide", title: "Projects and teams", group: "Guides", lead: "Group work toward a deadline.", blocks: [
      { h: "Projects", p: "Link tasks to a project when you create them. Progress and health are calculated for you." },
      { h: "Teams and departments", p: "Teams group people around work and departments group teams. Give each a lead or head, because __Home flags the ones without__." },
    ] },
    { slug: "messenger-guide", title: "Messenger and broadcasts", group: "Guides", lead: "Talk where the work is.", blocks: [
      { h: "Three kinds of chat", p: "Direct messages, groups and broadcasts. Broadcasts reach everyone, a department or a team and can ask each person to acknowledge. The sender or an admin can remove one for everyone." },
    ] },
    { slug: "reports-guide", title: "Reports and exports", group: "Guides", lead: "Hand over the numbers.", blocks: [
      { h: "Steps", p: "Choose the report, the period, the scope and the columns, preview it, then download.", steps: ["Open Reports and choose a type", "Set the dates and scope", "Pick columns and check the preview", "Export to Excel, PDF, Word or CSV"] },
    ] },
    { slug: "billing-guide", title: "Plans and billing", group: "Guides", lead: "Free, Pro and how to pay.", blocks: [
      { h: "Plans", p: "Free covers up to 3 people and 1 manager. __Pro is $10 a month, or $8 a month billed yearly.__ Only admins can change the plan." },
      { h: "Paying", p: "Billing opens from the Upgrade link in the header. Payment methods depend on your region and currency, and can include cards, Google Pay and UPI." },
    ] },
    { slug: "glossary", title: "Glossary", group: "Reference", lead: "The words ARGUS uses.", blocks: [
      { h: "Terms", p: "Short definitions.", bullets: ["__Proof__: evidence attached to a task", "__Approval__: a person other than the assignee confirming proof", "__Rework__: a task sent back with a reason", "__Broadcast__: an announcement to a whole audience", "__Scope__: the part of the company a person may see"] },
    ] },
    { slug: "faq", title: "FAQ", group: "Reference", lead: "Short answers.", blocks: [
      { h: "Can an admin read private messages?", p: "__No.__ Direct messages and groups are visible only to their members." },
      { h: "What if someone leaves?", p: "Deactivate them. Their access ends immediately and their history stays." },
      { h: "Can I export everything?", p: "Reports export up to 5,000 rows per file in four formats." },
    ] },
    { slug: "changelog", title: "Changelog", group: "Updates", lead: "What has shipped.", blocks: [
      { h: "Current release", p: "Tasks with proof and approval, projects with a timeline, teams, departments, people with safe role changes, Messenger with broadcasts, meetings with review calls, reports with exports, the assistant, role-based Home, search and billing.", note: "Dated entries will appear here for each future release." },
    ] },
    { slug: "trust-center", title: "Trust center", group: "Trust", lead: "How we handle your data.", blocks: [
      { h: "In plain words", p: "Your data belongs to your company and is scoped to it. __We describe what the product does and we do not claim certifications we do not hold.__ See the Enterprise pages for security, data handling and compliance." },
    ] },
    { slug: "help-center", title: "Help center", group: "Trust", planned: true, lead: "Searchable support articles.", blocks: [
      { h: "Planned", p: "Until then, use these guides, ask your admin, or contact sales." },
    ] },
  ],
};

export const SECTIONS: Section[] = [PRODUCT, ENTERPRISE, DEVELOPERS, RESOURCES];

export const NAV: { key: string; label: string; href?: string }[] = [
  { key: "product", label: "Product" }, { key: "enterprise", label: "Enterprise" }, { key: "developers", label: "Developers" },
  { key: "resources", label: "Resources" }, { key: "pricing", label: "Pricing", href: "/pricing" },
];

export const section = (k: string) => SECTIONS.find((s) => s.key === k);
export const pageOf = (k: string, slug: string) => section(k)?.pages.find((p) => p.slug === slug);

export const menuCols = (k: string) => {
  const g: Record<string, Page[]> = {};
  section(k)?.pages.forEach((p) => (g[p.group] ??= []).push(p));
  return Object.entries(g).map(([h, items]) => ({ h, items }));
};

/* The strip under the nav: where you are, and where else you can go */
export function crumbFor(path: string) {
  const [, a, b] = path.split("/");
  const s = section(a);
  if (s) return { label: s.label, page: b ? pageOf(a, b)?.title ?? null : null, links: s.pages.map((p) => ({ label: p.title, href: `/${a}/${p.slug}` })) };
  if (a === "pricing") return { label: "Pricing", page: null, links: [] };
  if (a === "contact-sales") return { label: "Contact sales", page: null, links: [] };
  return { label: "ARGUS", page: null, links: [
  { label: "Role demo", href: "/#roles" },
  { label: "Messages and meetings", href: "/#communicate" },
  { label: "Teams and departments", href: "/#organization" },
  { label: "Capabilities", href: "/#map" },
  { label: "Assistant", href: "/#assistant" },
  { label: "Trust", href: "/#trust" },
  { label: "Pricing", href: "/#pricing" },
],}
}