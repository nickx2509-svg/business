import mongoose from "mongoose";
import bcrypt from "bcryptjs";

interface UserI {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  status: "ACTIVE" | "DISABLED";
  companyId?: mongoose.Types.ObjectId;
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
  
}

const userSchema = new mongoose.Schema(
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
      index: true,
    },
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
    emailVerifiedAt: { type: Date, default: null },
googleId: { type: String, default: undefined, index: { unique: true, sparse: true } },
lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const User =
  (mongoose.models.User as mongoose.Model<UserI>) ||
  mongoose.model("User", userSchema);

export default User;
