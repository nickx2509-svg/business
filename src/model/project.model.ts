import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    key: { type: String, required: true, maxlength: 4 },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    description: { type: String, default: "", maxlength: 300 },
    status: { type: String, enum: ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"], default: "ACTIVE" },
    visibility: { type: String, enum: ["COMPANY", "PRIVATE"], default: "COMPANY" },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    memberIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    teamIds: [{ type: Schema.Types.ObjectId, ref: "Team" }],
    startAt: { type: Date, required: true },
    dueAt: { type: Date, required: true },
    statusLog: [{ from: String, to: String, by: { type: Schema.Types.ObjectId }, at: { type: Date, default: Date.now }, note: { type: String, maxlength: 200 } }],
    milestones: [{ name: { type: String, required: true, maxlength: 80 }, dueAt: { type: Date, default: null }, done: { type: Boolean, default: false } }],
  },
  { timestamps: true },
);

s.index({ companyId: 1, status: 1, dueAt: 1 });
s.index({ companyId: 1, memberIds: 1 });
s.index({ companyId: 1, ownerId: 1 });

export default models.Project || model("Project", s);