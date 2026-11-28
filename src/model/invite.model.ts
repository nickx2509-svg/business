import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  role: { type: String, enum: ["ADMIN", "MANAGER", "EMPLOYEE"], default: "EMPLOYEE" },
  teamId: { type: Schema.Types.ObjectId, default: null },
  departmentId: { type: Schema.Types.ObjectId, default: null },
  invitedBy: { type: Schema.Types.ObjectId, required: true },
  tokenHash: { type: String, required: true, unique: true },
  status: { type: String, enum: ["PENDING", "ACCEPTED", "REVOKED", "EXPIRED"], default: "PENDING" },
  expiresAt: { type: Date, required: true },
  emailedAt: { type: Date, default: null },
}, { timestamps: true });
s.index({ companyId: 1, status: 1, createdAt: -1 });
s.index({ companyId: 1, email: 1, status: 1 });

export default models.Invite || model("Invite", s);