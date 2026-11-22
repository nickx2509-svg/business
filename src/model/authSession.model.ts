import { Schema, models, model } from "mongoose";

const s = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    refreshTokenHash: { type: String, required: true, unique: true },
    familyId: { type: Schema.Types.ObjectId, required: true, index: true }, // one device login = one family
    familyStartedAt: { type: Date, required: true },
    deviceName: { type: String, default: "Unknown device" },
    deviceType: { type: String, enum: ["web", "mobile"], default: "web" },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    activeCompanyId: { type: Schema.Types.ObjectId, default: null }, // chosen on the server, validated on every request
    lastUsedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    rotatedAt: { type: Date, default: null }, // set when this refresh token was exchanged for a new one
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

s.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 }); // delete a day after expiry
s.index({ userId: 1, revokedAt: 1, rotatedAt: 1, expiresAt: 1 });

export default models.AuthSession || model("AuthSession", s);