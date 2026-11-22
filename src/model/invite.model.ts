
import mongoose, { Schema } from "mongoose";

export interface InviteI {
  companyId: mongoose.Types.ObjectId;
  email: string;
  tokenHash: string;
  role: "MANAGER" | "EMPLOYEE";
  jobTitle: string;
  departmentId?: mongoose.Types.ObjectId | null;
  teamId?: mongoose.Types.ObjectId | null;
  invitedBy: mongoose.Types.ObjectId;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expiresAt: Date;
  acceptedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const inviteSchema = new Schema<InviteI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    // Only the hash is stored. The real token exists only inside the link.
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ["MANAGER", "EMPLOYEE"],
      required: true,
    },
    jobTitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 60,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    teamId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"],
      default: "PENDING",
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    acceptedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// One live invite per email per company.
inviteSchema.index(
  { companyId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "PENDING" },
  }
);

// Fast list for the Invites tab.
inviteSchema.index({ companyId: 1, status: 1, createdAt: -1 });

const Invite =
  (mongoose.models.Invite as mongoose.Model<InviteI> | undefined) ??
  mongoose.model<InviteI>("Invite", inviteSchema);

export default Invite;
