// model/task.model.ts

import mongoose, { Schema, model, models } from "mongoose";

// ==============================
// TYPES
// ==============================

export type TaskType = "PERSONAL" | "TEAM" | "PROJECT";

export type TaskStatus =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PAUSED"
  | "PROOF_SUBMITTED"
  | "VERIFIED"
  | "REJECTED"
  | "BLOCKED"
  | "CLOSED";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type ProofType = "TEXT" | "IMAGE" | "FILE" | "VOICE";

// ==============================
// PROOF INTERFACE
// ==============================

export interface TaskProofI {
  type: ProofType;
  url?: string;
  text?: string;
  note?: string;
  summary?: string;
  githubLink?: string;
  previewLink?: string;
  createdAt?: Date;
}

// ==============================
// MAIN TASK INTERFACE
// ==============================

export interface TaskI {
  _id?: mongoose.Types.ObjectId;
  departmentId?: mongoose.Types.ObjectId;

  companyId: mongoose.Types.ObjectId;
  taskType: TaskType;

  projectId?: mongoose.Types.ObjectId | null;
  assignedToTeamId?: mongoose.Types.ObjectId | null;

  title: string;
  description?: string;

  createdByUserId: mongoose.Types.ObjectId;
  assignedToUserId?: mongoose.Types.ObjectId | null;

  priority: TaskPriority;
  status: TaskStatus;

  deadline?: Date | null;
  committedAt?: Date | null;
  startedAt?: Date | null;
  endedAt?: Date | null;
  focusStoppedAt?: Date | null;

  expectedMinutes?: number;
  actualMinutes?: number;
  workNotes?: {
    text: string;
    createdAt: Date;
  }[];

  lateAt?: Date | null;

  blockedAt?: Date | null;
  blockReason?: string;

  proofRequired?: boolean;
  proofs?: TaskProofI[];

  reviewedByUserId?: mongoose.Types.ObjectId | null;
  qualityRating?: number | null;
  reviewNote?: string;

  aiSummary?: string;
  aiRiskFlag?: boolean;

  isArchived?: boolean;

  focusSessionStartedAt?: Date | null;
  focusTimeLimitMinutes?: number;

  // NEW — total seconds actually spent in focus across ALL past sessions
  // for this task. This is what survives pause/resume. On pause we add
  // (now - focusSessionStartedAt) to this. On resume we leave it alone
  // and just start a fresh focusSessionStartedAt.
  focusAccumulatedSeconds?: number;

  completionPercentage?: number;
  lastActivityAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

// ==============================
// PROOF SCHEMA
// ==============================

const TaskProofSchema = new Schema<TaskProofI>({
  type: {
    type: String,
    enum: ["TEXT", "IMAGE", "FILE", "VOICE"],
    required: true,
  },
  url: { type: String, default: "" },
  text: { type: String, default: "" },
  note: { type: String, default: "" },
  summary: { type: String, default: "" },
  githubLink: { type: String, default: "" },
  previewLink: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

// ==============================
// TASK SCHEMA
// ==============================

const TaskSchema = new Schema<TaskI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },

    taskType: {
      type: String,
      enum: ["PERSONAL", "TEAM", "PROJECT"],
      required: true,
      default: "PERSONAL",
      index: true,
    },

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true,
    },

    assignedToTeamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    assignedToUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    workNotes: [
      {
        text: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
      index: true,
    },

    status: {
      type: String,
      enum: [
        "QUEUED",
        "COMMITTED",
        "IN_FOCUS",
        "PAUSED",
        "PROOF_SUBMITTED",
        "VERIFIED",
        "REJECTED",
        "BLOCKED",
        "CLOSED",
      ],
      default: "QUEUED",
      index: true,
    },

    deadline: { type: Date, default: null, index: true },
    committedAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    focusStoppedAt: { type: Date, default: null },

    expectedMinutes: { type: Number, default: 0, min: 0 },
    actualMinutes: { type: Number, default: 0, min: 0 },

    lateAt: { type: Date, default: null, index: true },

    blockedAt: { type: Date, default: null },
    blockReason: { type: String, default: "", maxlength: 500 },

    proofRequired: { type: Boolean, default: false },
    proofs: { type: [TaskProofSchema], default: [] },

    reviewedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    qualityRating: { type: Number, default: null, min: 1, max: 5 },
    reviewNote: { type: String, default: "", maxlength: 1000 },

    aiSummary: { type: String, default: "" },
    aiRiskFlag: { type: Boolean, default: false, index: true },

    isArchived: { type: Boolean, default: false, index: true },

    focusSessionStartedAt: { type: Date, default: null },
    focusTimeLimitMinutes: { type: Number, default: 45 },

    // NEW FIELD
    focusAccumulatedSeconds: { type: Number, default: 0, min: 0 },

    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    lastActivityAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  },
);

// ==============================
// INDEXES
// ==============================

TaskSchema.index({ companyId: 1, assignedToUserId: 1, status: 1 });
TaskSchema.index({ companyId: 1, projectId: 1 });
TaskSchema.index({ companyId: 1, assignedToTeamId: 1 });

// ==============================
// MODEL
// ==============================

const Task =
  (models.Task as mongoose.Model<TaskI>) || model<TaskI>("Task", TaskSchema);

export default Task;
