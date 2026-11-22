import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    title: { type: String, required: true, maxlength: 80 },
    kind: { type: String, enum: ["MEETING", "HUDDLE", "VERIFICATION"], default: "MEETING" },
    hostId: { type: Schema.Types.ObjectId, required: true },
    invitedIds: [{ type: Schema.Types.ObjectId }],
    startAt: { type: Date, required: true },
    durationMin: { type: Number, default: 30 },
    agenda: { type: String, default: "", maxlength: 500 },
    taskId: { type: Schema.Types.ObjectId, default: null },
    status: { type: String, enum: ["SCHEDULED", "LIVE", "ENDED", "CANCELLED"], default: "SCHEDULED" },
    code: { type: String, required: true, unique: true },
    endedAt: { type: Date, default: null },
    attended: [{ type: Schema.Types.ObjectId }],
    notes: { type: String, default: "", maxlength: 5000 },
    actions: [{
      text: { type: String, required: true, maxlength: 200 },
      assigneeId: { type: Schema.Types.ObjectId, required: true },
      createdBy: { type: Schema.Types.ObjectId, required: true },
      taskId: { type: Schema.Types.ObjectId, default: null },
    }],
  },
  { timestamps: true },
);
s.index({ companyId: 1, hostId: 1, startAt: -1 });
s.index({ companyId: 1, invitedIds: 1, startAt: -1 });

export default models.Meeting || model("Meeting", s);