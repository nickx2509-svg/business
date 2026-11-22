import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    conversationId: { type: Schema.Types.ObjectId, required: true },
    seq: { type: Number, required: true },
    senderId: { type: Schema.Types.ObjectId, required: true },
    text: { type: String, default: "", maxlength: 4000 },
    replyToId: { type: Schema.Types.ObjectId, default: null },
    fileIds: [{ type: Schema.Types.ObjectId }],
    edited: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    reactions: [{ _id: false, emoji: String, userIds: [{ type: Schema.Types.ObjectId }] }],
    requireAck: { type: Boolean, default: false },
    ackedBy: [{ type: Schema.Types.ObjectId }],
    clientId: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
s.index({ conversationId: 1, seq: 1 }, { unique: true });
s.index({ conversationId: 1, senderId: 1, clientId: 1 }, { unique: true, partialFilterExpression: { clientId: { $type: "string" } } });

export default models.Message || model("Message", s);