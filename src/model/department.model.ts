import mongoose, { Schema, models, model } from "mongoose";

const DepartmentSchema = new Schema(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    headId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "ARCHIVED"],
      default: "ACTIVE",
    },

    budget: {
      type: Number,
      default: null,
    },

    color: {
      type: String,
      default: "#6DB2F8",
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

DepartmentSchema.index(
  {
    companyId: 1,
    name: 1,
  },
  {
    unique: true,
  },
);

export default models.Department || model("Department", DepartmentSchema);
