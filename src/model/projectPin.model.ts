import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  projectId: { type: Schema.Types.ObjectId, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });
s.index({ userId: 1, projectId: 1 }, { unique: true });

export default models.ProjectPin || model("ProjectPin", s);