import mongoose, { Schema } from "mongoose";

interface IInvite {
  email: string;
  token: string;
  companyId: mongoose.Types.ObjectId;
  invitedBy: mongoose.Types.ObjectId;
  role: "MANAGER" | "EMPLOYEE"; // ✅ Only MANAGER and EMPLOYEE
  status: "PENDING" | "ACCEPTED" | "EXPIRED";
  departmentId?: mongoose.Types.ObjectId | null;
  teamId?: mongoose.Types.ObjectId | null;
  jobTitle?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const inviteSchema = new Schema<IInvite>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["MANAGER", "EMPLOYEE"], // ✅ No ADMIN here
      default: "EMPLOYEE",
    },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "EXPIRED"],
      default: "PENDING",
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    jobTitle: {
      type: String,
      trim: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },

    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for faster queries
inviteSchema.index({ email: 1, companyId: 1 });
inviteSchema.index({ token: 1, status: 1 });

const Invite =
  mongoose.models.Invite || mongoose.model<IInvite>("Invite", inviteSchema);

export default Invite;
