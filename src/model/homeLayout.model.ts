import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  order: [{ type: String }],
  hidden: [{ type: String }],
}, { timestamps: true });
s.index({ companyId: 1, userId: 1 }, { unique: true });

export default models.HomeLayout || model("HomeLayout", s);