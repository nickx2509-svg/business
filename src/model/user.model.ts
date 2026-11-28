
import mongoose from "mongoose";

interface UserI {
  _id?: mongoose.Types.ObjectId;

  name: string;
  email: string;
  password: string;

  status: "ACTIVE" | "DISABLED";

  companyId?: mongoose.Types.ObjectId;

  image?: string;

  emailVerifiedAt?: Date | null;
  googleId?: string;
  lastLoginAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new mongoose.Schema<UserI>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // Password hashing is handled exclusively
    // by src/lib/auth/password.service.ts.
    password: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "DISABLED"],
      default: "ACTIVE",
    },

    image: {
      type: String,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      index: true,
    },

    emailVerifiedAt: {
      type: Date,
      default: null,
    },

    googleId: {
      type: String,
      default: undefined,
      index: {
        unique: true,
        sparse: true,
      },
    },

    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// IMPORTANT:
// Do not add password hashing middleware here.
// All passwords must be hashed before being
// passed to this model.

const User =
  (mongoose.models.User as mongoose.Model<UserI>) ||
  mongoose.model<UserI>("User", userSchema);

export default User;
