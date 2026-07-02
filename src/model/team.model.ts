import mongoose from "mongoose";
interface TeamI {
  _id?: mongoose.Types.ObjectId;
  companyId: mongoose.Types.ObjectId;
  name: string;
  managerId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  active?: boolean;
  status: "PENDING" | "ACTIVE" | "REJECTED";
  approvedBy?: mongoose.Schema.Types.ObjectId;
  departmentId?: mongoose.Schema.Types.ObjectId;
  memberIds?: mongoose.Types.ObjectId[];

  approvedAt: Date;
  createdAt?: Date;
  description?: string;
}

const teamSchema = new mongoose.Schema<TeamI>(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    active: {
      type: Boolean,
    },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "REJECTED"],
      default: "PENDING",
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    approvedAt: {
      type: Date,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },

    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    memberIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

const Team =
  (mongoose.models.Team as mongoose.Model<TeamI>) ||
  mongoose.model<TeamI>("Team", teamSchema);

export default Team;
