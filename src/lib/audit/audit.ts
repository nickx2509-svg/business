import auditEventModel from "../../model/auditEvent.model";
import connectDB from "../db";


export const ACTIONS: Record<string, { label: string; group: string }> = {
  ROLE_CHANGED: { label: "Role changed", group: "People" },
  PERSON_DEACTIVATED: { label: "Person deactivated", group: "People" },
  PERSON_REACTIVATED: { label: "Person reactivated", group: "People" },
  INVITE_SENT: { label: "Invite sent", group: "People" },
  PROJECT_STATUS: { label: "Project status changed", group: "Projects" },
  PROJECT_DELETED: { label: "Project deleted", group: "Projects" },
  REPORT_EXPORTED: { label: "Report exported", group: "Reports" },
  PLAN_CHANGED: { label: "Plan changed", group: "Billing" },
  COMPANY_RENAMED: { label: "Company renamed", group: "Settings" },
  SESSIONS_REVOKED: { label: "Signed out everywhere", group: "Security" },
};
export const GROUPS = Array.from(new Set(Object.values(ACTIONS).map((a) => a.group)));

export async function audit(me: { userId: string; companyId: string }, action: string, o: { type?: string; id?: string; summary: string }) {
  try {
    await connectDB();
    await auditEventModel.create({ companyId: me.companyId, actorId: me.userId, action, targetType: o.type ?? "", targetId: o.id ?? "", summary: o.summary.slice(0, 200) });
  } catch (e) { console.error("[audit] could not record", action, e instanceof Error ? e.message : ""); }
}