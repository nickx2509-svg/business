import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    taskId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ["MATERIAL", "PROOF"], required: true },
    name: { type: String, required: true, maxlength: 120 },
    ext: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    key: { type: String, required: true, unique: true }, // where the bytes live. Never sent to the browser.
    uploadedBy: { type: Schema.Types.ObjectId, required: true },
    locked: { type: Boolean, default: false }, // proof becomes locked when it is submitted
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
s.index({ taskId: 1, createdAt: 1 });

export default models.TaskFile || model("TaskFile", s);