import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  seq: { type: Number, default: 0 },
});
s.index({ companyId: 1, name: 1 }, { unique: true });

export default models.Counter || model("Counter", s);