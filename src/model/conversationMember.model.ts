import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  conversationId: { type: Schema.Types.ObjectId, required: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  role: { type: String, enum: ["OWNER", "MEMBER"], default: "MEMBER" },
  lastReadSeq: { type: Number, default: 0 },
  inboxDismissedSeq: {
  type: Number,
  default: 0,
  min: 0,
},
}, { timestamps: true });
s.index({ conversationId: 1, userId: 1 }, { unique: true });
s.index({ companyId: 1, userId: 1 });

export default models.ConversationMember || model("ConversationMember", s);