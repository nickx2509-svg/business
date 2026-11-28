import { Schema, models, model } from "mongoose";

const s = new Schema({
  companyId: { type: Schema.Types.ObjectId, required: true },
  conversationId: { type: Schema.Types.ObjectId, required: true },
  messageId: { type: Schema.Types.ObjectId, default: null },
  uploadedBy: { type: Schema.Types.ObjectId, required: true },
  name: String, ext: String, mime: String, size: Number, key: String,
}, { timestamps: true });
s.index({ conversationId: 1, messageId: 1 });

export default models.MessageFile || model("MessageFile", s);