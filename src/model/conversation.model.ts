import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ["DM", "GROUP", "BROADCAST"], required: true },
    name: { type: String, default: "", maxlength: 60 },
    topic: { type: String, default: "", maxlength: 120 },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    dmKey: { type: String },       // "idA:idB" sorted, so a pair has one DM
    audienceKey: { type: String }, // ALL | MANAGERS | DEPT:id | TEAM:id
    msgSeq: { type: Number, default: 0 },
    lastAt: { type: Date, default: Date.now },
    lastText: { type: String, default: "" },
    lastSenderId: { type: Schema.Types.ObjectId },
    status: { type: String, enum: ["ACTIVE", "DELETED"], default: "ACTIVE" },
  },
  { timestamps: true },
);
s.index({ companyId: 1, dmKey: 1 }, { unique: true, partialFilterExpression: { dmKey: { $type: "string" } } });
s.index({ companyId: 1, audienceKey: 1 }, { unique: true, partialFilterExpression: { audienceKey: { $type: "string" } } });

export default models.Conversation || model("Conversation", s);