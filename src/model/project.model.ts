import mongoose, { Schema, model, models } from "mongoose";

// ==============================
// ✅ TYPES
// ==============================
export type ProjectStatus = "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";

export type ProjectPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

// ==============================
// ✅ INTERFACE
// ==============================
export interface ProjectI {
  _id?: mongoose.Types.ObjectId;

  // Multi-tenant core
  companyId: mongoose.Types.ObjectId;

  // Owner (Admin/Manager)
  ownerId: mongoose.Types.ObjectId;

  // Creator
  createdByUserId: mongoose.Types.ObjectId;

  // Main fields
  title: string;
  description?: string;

  // Status + priority
  status: ProjectStatus;
  priority: ProjectPriority;

  // Dates
  startDate?: Date | null;
  endDate?: Date | null;

  // tags for search/filter
  tags?: string[];

  // timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

// ==============================
// ✅ SCHEMA
// ==============================
const ProjectSchema = new Schema<ProjectI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"],
      default: "ACTIVE",
      index: true,
    },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "MEDIUM",
      index: true,
    },

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },

    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

// ==============================
// ✅ MODEL EXPORT
// ==============================
const Project = models.Project || model<ProjectI>("Project", ProjectSchema);

export default Project;
