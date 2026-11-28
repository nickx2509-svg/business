export type Legal = { slug: string; title: string; intro: string; sections: { h: string; p: string }[] };

export const LEGAL: Legal[] = [
  { slug: "terms", title: "Terms of service", intro: "The rules for using ARGUS.", sections: [
    { h: "Who these terms are between", p: "[Company legal name, address]. By creating a workspace you agree on behalf of your organisation." },
    { h: "Your account and workspace", p: "Admins are responsible for who they invite and what roles they give. Keep sign-in details secure." },
    { h: "Your content", p: "Your tasks, files, messages and records belong to your organisation. We process them only to run the service." },
    { h: "Payment", p: "Paid plans renew until cancelled. Prices and taxes are shown at checkout. [Refund terms to be written.]" },
    { h: "Acceptable use", p: "No unlawful content, no attempts to break access controls, no abuse of the service." },
    { h: "Availability and liability", p: "[To be written by counsel: uptime commitments, limits of liability, governing law.]" },
  ] },
  { slug: "privacy", title: "Privacy policy", intro: "What we collect and why.", sections: [
    { h: "What we collect", p: "Account details (name, email), the work content your organisation adds, usage records such as sign-in sessions, and billing details handled by our payment provider." },
    { h: "How we use it", p: "To run ARGUS, secure accounts, send service emails and provide support. If your organisation uses the assistant, questions and the data needed to answer them go to the AI provider configured for your workspace." },
    { h: "Who we share it with", p: "Service providers that run our hosting, email, payments, video and AI. [List providers and locations.]" },
    { h: "Your rights", p: "You can download your data from Settings. To correct or delete it, contact your organisation's admin or us. [Add jurisdiction-specific rights.]" },
    { h: "Retention", p: "Notifications are deleted after 90 days. [State retention for other data.]" },
    { h: "Contact", p: "[Privacy contact email and address.]" },
  ] },
  { slug: "cookies", title: "Cookie policy", intro: "The cookies and storage we use.", sections: [
    { h: "Necessary", p: "Sign-in and security cookies, and a record of your cookie choice. These are always on." },
    { h: "Analytics and marketing", p: "Off unless you accept them in the cookie panel. You can change your choice from Cookie settings in the footer." },
  ] },
];