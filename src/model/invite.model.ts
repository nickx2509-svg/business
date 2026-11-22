import mongoose, { Schema, models, model } from "mongoose";

const inviteSchema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },

    // Only the hash is stored. The real token exists only inside the link.
    tokenHash: { type: String, required: true, unique: true },

    role: { type: String, enum: ["MANAGER", "EMPLOYEE"], required: true },
    jobTitle: { type: String, default: "", trim: true, maxlength: 60 },
    departmentId: { type: Schema.Types.ObjectId, default: null },
    teamId: { type: Schema.Types.ObjectId, default: null },

    invitedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"],
      default: "PENDING",
    },
    expiresAt: { type: Date, required: true },
    acceptedAt: { type: Date },
  },
  { timestamps: true },
);

// One live invite per email per company. The database enforces it, even for double clicks.
inviteSchema.index(
  { companyId: 1, email: 1 },
  { unique: true, partialFilterExpression: { status: "PENDING" } },
);
// Fast list for the Invites tab
inviteSchema.index({ companyId: 1, status: 1, createdAt: -1 });

export default models.Invite || model("Invite", inviteSchema);