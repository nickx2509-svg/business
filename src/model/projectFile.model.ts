import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    projectId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true, maxlength: 120 },
    ext: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    key: { type: String, required: true, unique: true }, // never sent to the browser
    uploadedBy: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
s.index({ projectId: 1, createdAt: -1 });

export default models.ProjectFile || model("ProjectFile", s);