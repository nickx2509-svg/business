import { Schema, models, model } from "mongoose";

const msg = new Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true, maxlength: 12000 },
  tools: [{ type: String }],
  at: { type: Date, default: Date.now },
});

const s = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    publicId: { type: String, required: true, unique: true }, // random, goes in the URL
    title: { type: String, default: "New chat", maxlength: 80 },
    messages: [msg],
  },
  { timestamps: true },
);
s.index({ companyId: 1, userId: 1, updatedAt: -1 });

export default models.AiChat || model("AiChat", s);