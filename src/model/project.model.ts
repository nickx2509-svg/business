import mongoose, { Schema, model, models } from "mongoose";

// ==============================
// TYPES
// ==============================

export type ProjectStatus =
  | "DRAFT"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "ARCHIVED";

export type ProjectPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type ProjectHealth = "HEALTHY" | "AT_RISK" | "CRITICAL";

export type ProjectApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

// ==============================
// INTERFACE
// ==============================

export interface ProjectI {
  _id?: mongoose.Types.ObjectId;

  // Multi tenant
  companyId: mongoose.Types.ObjectId;

  // Owner
  ownerId: mongoose.Types.ObjectId;

  // Creator
  createdByUserId: mongoose.Types.ObjectId;

  // Main fields
  title: string;
  description?: string;
  budget?: number;

  // State
  status: ProjectStatus;

  priority: ProjectPriority;

  health: ProjectHealth;

  // Approval
  approvalStatus: ProjectApprovalStatus;

  approvedByUserId?: mongoose.Types.ObjectId | null;

  // Dates
  startDate?: Date | null;

  endDate?: Date | null;

  // Search tags
  tags?: string[];

  // Archive
  isArchived?: boolean;
  department?: string;

  departmentId?: mongoose.Types.ObjectId | null;
  teamIds?: mongoose.Types.ObjectId[];

  // timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

// ==============================
// SCHEMA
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
      enum: ["DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"],
      default: "DRAFT",
      index: true,
    },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "MEDIUM",
      index: true,
    },

    health: {
      type: String,
      enum: ["HEALTHY", "AT_RISK", "CRITICAL"],
      default: "HEALTHY",
    },

    approvalStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },

    approvedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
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

    isArchived: {
      type: Boolean,
      default: false,
    },
    teamIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Team",
      },
    ],
    budget: {
      type: Number,
      default: 0,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// ==============================
// MODEL
// ==============================

const Project =
  (models.Project as mongoose.Model<ProjectI>) ||
  model<ProjectI>("Project", ProjectSchema);

export default Project;
