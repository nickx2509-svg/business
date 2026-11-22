import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, required: true, maxlength: 30 },
    title: { type: String, required: true, maxlength: 80 },
    body: { type: String, default: "", maxlength: 200 },
    link: { type: String, required: true, maxlength: 200 }, // a path inside the workspace
    actorId: { type: Schema.Types.ObjectId, default: null },
    readAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
s.index({ companyId: 1, userId: 1, archivedAt: 1, createdAt: -1 });
s.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 86400 }); // old alerts delete themselves

export default models.Notification || model("Notification", s);