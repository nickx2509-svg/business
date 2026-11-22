import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  conversationId: { type: Schema.Types.ObjectId, required: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  lastReadSeq: { type: Number, default: 0 },
  muted: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
});
s.index({ conversationId: 1, userId: 1 }, { unique: true });
s.index({ companyId: 1, userId: 1 });

export default models.ConversationMember || model("ConversationMember", s);