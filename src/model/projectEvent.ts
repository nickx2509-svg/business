// model/projectEvent.model.ts

import mongoose, { Schema, model, models } from "mongoose";

// ============================================================
// PROJECT EVENT TYPES
// ============================================================

export type ProjectEventType =
  // ----------------------------------------------------------
  // PROJECT CREATION
  // ----------------------------------------------------------
  | "PROJECT_CREATED"

  // ----------------------------------------------------------
  // PROJECT EDITING
  // ----------------------------------------------------------
  | "PROJECT_UPDATED"
  | "PROJECT_DETAILS_UPDATED"
  | "PROJECT_PRIORITY_CHANGED"
  | "PROJECT_OWNER_CHANGED"
  | "PROJECT_DATES_CHANGED"
  | "PROJECT_BUDGET_CHANGED"
  | "PROJECT_TAGS_CHANGED"

  // ----------------------------------------------------------
  // APPROVAL WORKFLOW
  // ----------------------------------------------------------
  | "PROJECT_APPROVAL_REQUESTED"
  | "PROJECT_APPROVED"
  | "PROJECT_REJECTED"
  | "PROJECT_APPROVAL_CANCELLED"

  // ----------------------------------------------------------
  // LIFECYCLE
  // ----------------------------------------------------------
  | "PROJECT_STARTED"
  | "PROJECT_PAUSED"
  | "PROJECT_RESUMED"
  | "PROJECT_COMPLETED"
  | "PROJECT_REOPENED"

  // ----------------------------------------------------------
  // ARCHIVE
  // ----------------------------------------------------------
  | "PROJECT_ARCHIVED"
  | "PROJECT_UNARCHIVED"

  // ----------------------------------------------------------
  // ORGANIZATION
  // ----------------------------------------------------------
  | "PROJECT_DEPARTMENT_CHANGED"
  | "PROJECT_TEAM_ADDED"
  | "PROJECT_TEAM_REMOVED"
  | "PROJECT_MEMBER_ADDED"
  | "PROJECT_MEMBER_REMOVED"

  // ----------------------------------------------------------
  // TASK ACTIVITY
  // ----------------------------------------------------------
  | "PROJECT_TASK_CREATED"
  | "PROJECT_TASK_COMPLETED"
  | "PROJECT_TASK_VERIFIED"
  | "PROJECT_TASK_REOPENED"

  // ----------------------------------------------------------
  // HEALTH / RISK
  // ----------------------------------------------------------
  | "PROJECT_HEALTH_CHANGED"
  | "PROJECT_RISK_CHANGED"

  // ----------------------------------------------------------
  // SYSTEM / AI
  // ----------------------------------------------------------
  | "PROJECT_LATE_DETECTED"
  | "PROJECT_RISK_FLAGGED"
  | "AI_PROJECT_INSIGHT_GENERATED"
  | "AI_PROJECT_RISK_DETECTED";

// ============================================================
// EVENT ACTOR
// ============================================================

export type ProjectEventActorType = "USER" | "SYSTEM" | "AI";

// ============================================================
// PROJECT EVENT INTERFACE
// ============================================================

export interface ProjectEventI {
  _id?: mongoose.Types.ObjectId;

  // ==========================================================
  // MULTI-TENANT
  // ==========================================================

  companyId: mongoose.Types.ObjectId;

  // ==========================================================
  // PROJECT
  // ==========================================================

  projectId: mongoose.Types.ObjectId;

  // ==========================================================
  // ACTOR
  // ==========================================================

  actorUserId?: mongoose.Types.ObjectId | null;

  actorType: ProjectEventActorType;

  // ==========================================================
  // EVENT
  // ==========================================================

  type: ProjectEventType;

  // Human-readable timeline message
  message?: string;

  // ==========================================================
  // STATE CHANGE
  // ==========================================================

  previousStatus?: string | null;

  newStatus?: string | null;

  previousApprovalStatus?: string | null;

  newApprovalStatus?: string | null;

  previousPriority?: string | null;

  newPriority?: string | null;

  // ==========================================================
  // CHANGE DETAILS
  // ==========================================================

  field?: string;

  previousValue?: unknown;

  newValue?: unknown;

  // ==========================================================
  // REASON / COMMENT
  // ==========================================================

  reason?: string;

  comment?: string;

  // ==========================================================
  // RELATED USER
  // ==========================================================

  targetUserId?: mongoose.Types.ObjectId | null;

  // ==========================================================
  // RELATED TEAM
  // ==========================================================

  targetTeamId?: mongoose.Types.ObjectId | null;

  // ==========================================================
  // RELATED TASK
  // ==========================================================

  targetTaskId?: mongoose.Types.ObjectId | null;

  // ==========================================================
  // EXTRA METADATA
  // ==========================================================

  meta?: Record<string, unknown>;

  // ==========================================================
  // TIMESTAMP
  // ==========================================================

  createdAt?: Date;

  updatedAt?: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const ProjectEventSchema = new Schema<ProjectEventI>(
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
    // PROJECT
    // ========================================================

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    // ========================================================
    // ACTOR
    // ========================================================

    actorUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    actorType: {
      type: String,
      enum: ["USER", "SYSTEM", "AI"],
      default: "USER",
      required: true,
      index: true,
    },

    // ========================================================
    // EVENT TYPE
    // ========================================================

    type: {
      type: String,
      enum: [
        // Creation
        "PROJECT_CREATED",

        // Editing
        "PROJECT_UPDATED",
        "PROJECT_DETAILS_UPDATED",
        "PROJECT_PRIORITY_CHANGED",
        "PROJECT_OWNER_CHANGED",
        "PROJECT_DATES_CHANGED",
        "PROJECT_BUDGET_CHANGED",
        "PROJECT_TAGS_CHANGED",

        // Approval
        "PROJECT_APPROVAL_REQUESTED",
        "PROJECT_APPROVED",
        "PROJECT_REJECTED",
        "PROJECT_APPROVAL_CANCELLED",

        // Lifecycle
        "PROJECT_STARTED",
        "PROJECT_PAUSED",
        "PROJECT_RESUMED",
        "PROJECT_COMPLETED",
        "PROJECT_REOPENED",

        // Archive
        "PROJECT_ARCHIVED",
        "PROJECT_UNARCHIVED",

        // Organization
        "PROJECT_DEPARTMENT_CHANGED",
        "PROJECT_TEAM_ADDED",
        "PROJECT_TEAM_REMOVED",
        "PROJECT_MEMBER_ADDED",
        "PROJECT_MEMBER_REMOVED",

        // Tasks
        "PROJECT_TASK_CREATED",
        "PROJECT_TASK_COMPLETED",
        "PROJECT_TASK_VERIFIED",
        "PROJECT_TASK_REOPENED",

        // Health / Risk
        "PROJECT_HEALTH_CHANGED",
        "PROJECT_RISK_CHANGED",

        // System / AI
        "PROJECT_LATE_DETECTED",
        "PROJECT_RISK_FLAGGED",
        "AI_PROJECT_INSIGHT_GENERATED",
        "AI_PROJECT_RISK_DETECTED",
      ],
      required: true,
      index: true,
    },

    // ========================================================
    // HUMAN READABLE MESSAGE
    // ========================================================

    message: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    // ========================================================
    // STATUS CHANGE
    // ========================================================

    previousStatus: {
      type: String,
      default: null,
    },

    newStatus: {
      type: String,
      default: null,
    },

    // ========================================================
    // APPROVAL CHANGE
    // ========================================================

    previousApprovalStatus: {
      type: String,
      default: null,
    },

    newApprovalStatus: {
      type: String,
      default: null,
    },

    // ========================================================
    // PRIORITY CHANGE
    // ========================================================

    previousPriority: {
      type: String,
      default: null,
    },

    newPriority: {
      type: String,
      default: null,
    },

    // ========================================================
    // GENERIC FIELD CHANGE
    // ========================================================

    field: {
      type: String,
      default: null,
    },

    previousValue: {
      type: Schema.Types.Mixed,
      default: null,
    },

    newValue: {
      type: Schema.Types.Mixed,
      default: null,
    },

    // ========================================================
    // REASON
    // ========================================================

    reason: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    // ========================================================
    // COMMENT
    // ========================================================

    comment: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    // ========================================================
    // RELATED USER
    // ========================================================

    targetUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // ========================================================
    // RELATED TEAM
    // ========================================================

    targetTeamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
      index: true,
    },

    // ========================================================
    // RELATED TASK
    // ========================================================

    targetTaskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      default: null,
      index: true,
    },

    // ========================================================
    // EXTRA METADATA
    // ========================================================

    meta: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

// ============================================================
// INDEXES
// ============================================================

// Project timeline
ProjectEventSchema.index({
  projectId: 1,
  createdAt: -1,
});

// Company-wide project activity
ProjectEventSchema.index({
  companyId: 1,
  createdAt: -1,
});

// Project + event type
ProjectEventSchema.index({
  projectId: 1,
  type: 1,
  createdAt: -1,
});

// Actor activity
ProjectEventSchema.index({
  companyId: 1,
  actorUserId: 1,
  createdAt: -1,
});

// Approval activity
ProjectEventSchema.index({
  companyId: 1,
  type: 1,
  createdAt: -1,
});

// Related task activity
ProjectEventSchema.index({
  targetTaskId: 1,
  createdAt: -1,
});

// ============================================================
// MODEL
// ============================================================

const ProjectEvent =
  (models.ProjectEvent as mongoose.Model<ProjectEventI>) ||
  model<ProjectEventI>("ProjectEvent", ProjectEventSchema);

export default ProjectEvent;
