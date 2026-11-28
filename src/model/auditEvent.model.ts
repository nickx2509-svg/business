import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  actorId: { type: Schema.Types.ObjectId, required: true },
  action: { type: String, required: true },
  targetType: { type: String, default: "" },
  targetId: { type: String, default: "" },
  summary: { type: String, default: "", maxlength: 200 },
}, { timestamps: { createdAt: true, updatedAt: false } });
s.index({ companyId: 1, createdAt: -1 });
s.index({ companyId: 1, action: 1, createdAt: -1 });

export default models.AuditEvent || model("AuditEvent", s);