import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  kind: { type: String, enum: ["DM", "GROUP", "BROADCAST"], required: true },
  publicId: { type: String },                    // random key used in the address
  name: { type: String, default: "", maxlength: 80 },
  dmKey: { type: String },                       // "<idA>_<idB>" sorted, one DM per pair
  audienceKey: { type: String },                 // broadcasts: company, dept:<id>, team:<id>
  createdBy: { type: Schema.Types.ObjectId },
  status: { type: String, enum: ["ACTIVE", "ARCHIVED"], default: "ACTIVE" },
  msgSeq: { type: Number, default: 0 },
  lastAt: { type: Date, default: Date.now },
  lastText: { type: String, default: "" },
  lastSenderId: { type: Schema.Types.ObjectId },
}, { timestamps: true });

const only = (f: string) => ({ unique: true, partialFilterExpression: { [f]: { $type: "string" } } });
s.index({ publicId: 1 }, only("publicId"));
s.index({ companyId: 1, dmKey: 1 }, only("dmKey"));
s.index({ companyId: 1, audienceKey: 1 }, only("audienceKey"));

export default models.Conversation || model("Conversation", s);