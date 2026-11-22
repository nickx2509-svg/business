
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
  },
  { timestamps: true }
);

const Company =
  (mongoose.models.Company as mongoose.Model<CompanyI> | undefined) ??
  mongoose.model<CompanyI>("Company", CompanySchema);

export default Company;
