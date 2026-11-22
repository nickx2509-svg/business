import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    purpose: { type: String, enum: ["VERIFY_EMAIL", "LOGIN", "RESET_PASSWORD"], required: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

s.index({ email: 1, purpose: 1, createdAt: -1 });
s.index({ expiresAt: 1 }, { expireAfterSeconds: 3600 });

export default models.AuthCode || model("AuthCode", s);