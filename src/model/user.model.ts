import mongoose from "mongoose";
import bcrypt from "bcryptjs";

interface UserI {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "EMPLOYEE" | "MANAGER";
  companyId?: mongoose.Types.ObjectId | null;
  status: "ACTIVE" | "DISABLED"; // ✅ Removed INVITED
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new mongoose.Schema<UserI>(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["ADMIN", "EMPLOYEE", "MANAGER"],
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: false,
      default: undefined,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "DISABLED"], // ✅ Clean, only 2 states:
      default: "ACTIVE",
    },
    image: {
      type: String,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.models.User || mongoose.model<UserI>("User", userSchema);

export default User;
