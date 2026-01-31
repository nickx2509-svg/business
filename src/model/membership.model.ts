import mongoose from "mongoose";

interface MembershipI {
  _id?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  companyId: mongoose.Types.ObjectId;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  status: "INVITED" | "ACTIVE";
  createdAt?: Date;
  updatedAt?: Date;
}

const MembershipSchema = new mongoose.Schema<MembershipI>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    role: {
      type: String,
      enum: ["ADMIN", "MANAGER", "EMPLOYEE"],
      required: true,
    },
    status: {
      type: String,
      enum: ["INVITED", "ACTIVE"],
      default: "INVITED",
    },
  },
  { timestamps: true },
);

// 🚨 CRITICAL UNIQUE INDEX
MembershipSchema.index({ userId: 1, companyId: 1 }, { unique: true });

const Membership =
  mongoose.models.Membership ||
  mongoose.model<MembershipI>("Membership", MembershipSchema);

export default Membership;
