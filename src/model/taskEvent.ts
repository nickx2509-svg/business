import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    taskId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ["EVENT", "COMMENT", "PROOF_NOTE"], required: true },
    actorId: { type: Schema.Types.ObjectId, required: true },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
s.index({ taskId: 1, createdAt: 1 });

export default models.TaskEvent || model("TaskEvent", s);