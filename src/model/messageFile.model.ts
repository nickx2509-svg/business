import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    conversationId: { type: Schema.Types.ObjectId, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, required: true },
    messageId: { type: Schema.Types.ObjectId, default: null }, // empty until the message is sent
    name: { type: String, required: true, maxlength: 120 },
    ext: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    key: { type: String, required: true, unique: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
s.index({ conversationId: 1, uploadedBy: 1, messageId: 1 });

export default models.MessageFile || model("MessageFile", s);