import { Schema, models, model } from "mongoose";
const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  token: { type: String, required: true, unique: true },
  platform: { type: String, default: "" },
  lastSeenAt: { type: Date, default: Date.now },
}, { timestamps: true });
s.index({ userId: 1 });
export default models.PushDevice || model("PushDevice", s);