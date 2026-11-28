import mongoose from "mongoose";

interface CompanyI {
  _id?: mongoose.Types.ObjectId;
  name: string;
  ownerId?: mongoose.Types.ObjectId;
  plan: "FREE" | "PRO" | "ENTERPRISE";
  status: "TRIAL" | "ACTIVE" | "PAST_DUE" | "CANCELLED";
  maxUser: number;
  slug: string;
  maxManager: number;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  planInterval?: string | null;
  planStatus?: string | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const CompanySchema = new mongoose.Schema<CompanyI>(
  {
    name: {
      type: String,
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    plan: {
      type: String,
      enum: ["FREE", "PRO", "ENTERPRISE"],
      required: true,
    },
    status: {
      type: String,
      enum: ["TRIAL", "ACTIVE", "PAST_DUE", "CANCELLED"],
      required: true,
    },
    maxUser: {
      type: Number,
      default: 3,
    },
    maxManager: {
      type: Number,
      default: 1,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    stripeCustomerId: {
      type: String,
      default: null,
    },
    stripeSubscriptionId: {
      type: String,
      default: null,
    },
    planInterval: {
      type: String,
      default: null,
    },
    planStatus: {
      type: String,
      default: null,
    },
    currentPeriodEnd: {
      type: Date,
      default: null,
    },
    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Company =
  (mongoose.models.Company as mongoose.Model<CompanyI> | undefined) ??
  mongoose.model<CompanyI>("Company", CompanySchema);

export default Company;