// model/project.model.ts

import mongoose, { Schema, model, models } from "mongoose";

// ============================================================
// TYPES
// ============================================================

export type ProjectStatus =
  | "DRAFT"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "ARCHIVED";

export type ProjectPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type ProjectHealth = "HEALTHY" | "AT_RISK" | "CRITICAL";

export type ProjectApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ProjectVisibility = "PRIVATE" | "COMPANY";

export type ProjectRiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type ProjectStage =
  | "PLANNING"
  | "EXECUTION"
  | "PAUSED"
  | "COMPLETION"
  | "ARCHIVED";

// ============================================================
// INTERFACE
// ============================================================

export interface ProjectI {
  _id?: mongoose.Types.ObjectId;

  // ==========================================================
  // MULTI-TENANT
  // ==========================================================

  companyId: mongoose.Types.ObjectId;

  // ==========================================================
  // OWNERSHIP
  // ==========================================================

  ownerId: mongoose.Types.ObjectId;

  createdByUserId: mongoose.Types.ObjectId;

  // ==========================================================
  // MAIN PROJECT INFORMATION
  // ==========================================================

  title: string;

  description?: string;

  budget?: number;

  // ==========================================================
  // PROJECT IDENTITY
  // ==========================================================

  projectCode?: string;

  // ==========================================================
  // STATE
  // ==========================================================

  status: ProjectStatus;

  priority: ProjectPriority;

  health: ProjectHealth;

  currentStage?: ProjectStage;

  // ==========================================================
  // APPROVAL
  // ==========================================================

  approvalStatus: ProjectApprovalStatus;

  approvalRequestedAt?: Date | null;

  approvalRequestedByUserId?: mongoose.Types.ObjectId | null;

  approvedByUserId?: mongoose.Types.ObjectId | null;

  approvedAt?: Date | null;

  approvalComment?: string;

  rejectedAt?: Date | null;

  rejectedByUserId?: mongoose.Types.ObjectId | null;

  rejectionReason?: string;

  // ==========================================================
  // PAUSE INFORMATION
  // ==========================================================

  pausedAt?: Date | null;

  pausedByUserId?: mongoose.Types.ObjectId | null;

  pauseReason?: string;

  // ==========================================================
  // COMPLETION INFORMATION
  // ==========================================================

  completedAt?: Date | null;

  completedByUserId?: mongoose.Types.ObjectId | null;

  // ==========================================================
  // ARCHIVE INFORMATION
  // ==========================================================

  archivedAt?: Date | null;

  archivedByUserId?: mongoose.Types.ObjectId | null;

  // ==========================================================
  // DATES
  // ==========================================================

  startDate?: Date | null;

  endDate?: Date | null;

  // ==========================================================
  // ORGANIZATION
  // ==========================================================

  department?: string;

  departmentId?: mongoose.Types.ObjectId | null;

  teamIds?: mongoose.Types.ObjectId[];

  // ==========================================================
  // TAGS
  // ==========================================================

  tags?: string[];

  // ==========================================================
  // VISIBILITY
  // ==========================================================

  visibility?: ProjectVisibility;

  // ==========================================================
  // RISK
  // ==========================================================

  riskLevel?: ProjectRiskLevel;

  // ==========================================================
  // PROGRESS
  // ==========================================================

  progress?: number;

  // ==========================================================
  // TASK STATISTICS
  // ==========================================================

  totalTasks?: number;

  completedTasks?: number;

  activeTasks?: number;

  overdueTasks?: number;

  // ==========================================================
  // ACTIVITY
  // ==========================================================

  lastActivityAt?: Date | null;

  // ==========================================================
  // ADMIN NOTES
  // ==========================================================

  adminNotes?: string;

  // ==========================================================
  // ARCHIVE FLAG
  // ==========================================================

  isArchived?: boolean;

  // ==========================================================
  // TIMESTAMPS
  // ==========================================================

  createdAt?: Date;

  updatedAt?: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const ProjectSchema = new Schema<ProjectI>(
  {
    // ========================================================
    // MULTI-TENANT
    // ========================================================

    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    // ========================================================
    // OWNERSHIP
    // ========================================================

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
      index: true,
    },

    // ========================================================
    // PROJECT CODE
    // ========================================================

    projectCode: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      index: true,
    },

    // ========================================================
    // MAIN INFORMATION
    // ========================================================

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

    budget: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ========================================================
    // PROJECT STATUS
    // ========================================================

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
      index: true,
    },

    currentStage: {
      type: String,
      enum: ["PLANNING", "EXECUTION", "PAUSED", "COMPLETION", "ARCHIVED"],
      default: "PLANNING",
      index: true,
    },

    // ========================================================
    // APPROVAL WORKFLOW
    // ========================================================

    approvalStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },

    approvalRequestedAt: {
      type: Date,
      default: null,
    },

    approvalRequestedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    approvedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    approvalComment: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    // ========================================================
    // PAUSE WORKFLOW
    // ========================================================

    pausedAt: {
      type: Date,
      default: null,
    },

    pausedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    pauseReason: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    // ========================================================
    // COMPLETION
    // ========================================================

    completedAt: {
      type: Date,
      default: null,
    },

    completedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ========================================================
    // ARCHIVE
    // ========================================================

    archivedAt: {
      type: Date,
      default: null,
    },

    archivedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ========================================================
    // DATES
    // ========================================================

    startDate: {
      type: Date,
      default: null,
      index: true,
    },

    endDate: {
      type: Date,
      default: null,
      index: true,
    },

    // ========================================================
    // ORGANIZATION
    // ========================================================

    department: {
      type: String,
      default: "",
      trim: true,
    },

    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      default: null,
      index: true,
    },

    teamIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Team",
      },
    ],

    // ========================================================
    // TAGS
    // ========================================================

    tags: {
      type: [String],
      default: [],
    },

    // ========================================================
    // VISIBILITY
    // ========================================================

    visibility: {
      type: String,
      enum: ["PRIVATE", "COMPANY"],
      default: "COMPANY",
      index: true,
    },

    // ========================================================
    // RISK
    // ========================================================

    riskLevel: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "LOW",
      index: true,
    },

    // ========================================================
    // PROGRESS
    // ========================================================

    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // ========================================================
    // TASK COUNTERS
    // ========================================================

    totalTasks: {
      type: Number,
      default: 0,
      min: 0,
    },

    completedTasks: {
      type: Number,
      default: 0,
      min: 0,
    },

    activeTasks: {
      type: Number,
      default: 0,
      min: 0,
    },

    overdueTasks: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ========================================================
    // ACTIVITY
    // ========================================================

    lastActivityAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    // ========================================================
    // ADMIN NOTES
    // ========================================================

    adminNotes: {
      type: String,
      default: "",
      maxlength: 3000,
    },

    // ========================================================
    // ARCHIVE FLAG
    // ========================================================

    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// ============================================================
// INDEXES
// ============================================================

// Company + status
ProjectSchema.index({
  companyId: 1,
  status: 1,
});

// Company + approval
ProjectSchema.index({
  companyId: 1,
  approvalStatus: 1,
});

// Company + owner
ProjectSchema.index({
  companyId: 1,
  ownerId: 1,
});

// Company + department
ProjectSchema.index({
  companyId: 1,
  departmentId: 1,
});

// Company + priority
ProjectSchema.index({
  companyId: 1,
  priority: 1,
});

// Company + activity
ProjectSchema.index({
  companyId: 1,
  lastActivityAt: -1,
});

// Company + dates
ProjectSchema.index({
  companyId: 1,
  startDate: 1,
  endDate: 1,
});

// ============================================================
// MODEL
// ============================================================

const Project =
  (models.Project as mongoose.Model<ProjectI>) ||
  model<ProjectI>("Project", ProjectSchema);

export default Project;
