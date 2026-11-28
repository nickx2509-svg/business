import { Schema, models, model } from "mongoose";

export const STATUSES = ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_REQUIRED", "AWAITING_VERIFICATION", "VERIFIED", "REJECTED", "CLOSED"] as const;
export const PRIORITIES = ["URGENT", "HIGH", "MEDIUM", "LOW"] as const;

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    teamId: { type: Schema.Types.ObjectId, default: null },
    seq: { type: Number, required: true },
    key: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 2000 },
    status: { type: String, enum: STATUSES, default: "QUEUED" },
    priority: { type: String, enum: PRIORITIES, default: "MEDIUM" },
    priorityRank: { type: Number, default: 2 },
    assigneeId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdById: { type: Schema.Types.ObjectId, ref: "User", required: true },
    dueAt: { type: Date, default: null },
    dueKey: { type: Date, required: true }, // dueAt, or year 2999 when there is no date, so sorting puts "no date" last
    proofRequired: { type: Boolean, default: false },
    verifiedById: { type: Schema.Types.ObjectId, default: null },
    verifiedAt: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    startAt: { type: Date, default: null },
doFirst: { type: Boolean, default: false },
  },
  { timestamps: true },
);

s.index({ companyId: 1, seq: 1 }, { unique: true });
s.index({ companyId: 1, assigneeId: 1, status: 1 });
s.index({ companyId: 1, createdById: 1 });
s.index({ companyId: 1, status: 1, dueKey: 1 });
s.index({ companyId: 1, createdAt: -1 });
s.index({ companyId: 1, projectId: 1, status: 1 });
s.index({ companyId: 1, teamId: 1 });
export default models.Task || model("Task", s);