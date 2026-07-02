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

  // Multi tenant
  companyId: mongoose.Types.ObjectId;

  // Task type
  taskType: TaskType;

  // Optional relations
  projectId?: mongoose.Types.ObjectId | null;

  assignedToTeamId?: mongoose.Types.ObjectId | null;

  // Task details
  title: string;

  description?: string;

  // Creator
  createdByUserId: mongoose.Types.ObjectId;

  // Assignment
  assignedToUserId?: mongoose.Types.ObjectId | null;

  // State
  priority: TaskPriority;

  status: TaskStatus;

  // Dates
  deadline?: Date | null;

  committedAt?: Date | null;

  startedAt?: Date | null;

  endedAt?: Date | null;

  focusStoppedAt?: Date | null;

  // Time tracking
  expectedMinutes?: number;

  actualMinutes?: number;
  workNotes?: {
    text: string;
    createdAt: Date;
  }[];

  // Late tracking
  lateAt?: Date | null;

  // Block system
  blockedAt?: Date | null;

  blockReason?: string;

  // Proof system
  proofRequired?: boolean;

  proofs?: TaskProofI[];

  // Review system
  reviewedByUserId?: mongoose.Types.ObjectId | null;

  qualityRating?: number | null;

  reviewNote?: string;

  // AI
  aiSummary?: string;

  aiRiskFlag?: boolean;

  // Archive
  isArchived?: boolean;
  // ==============================
  // ADD INSIDE TASK INTERFACE
  // ==============================

  focusSessionStartedAt?: Date | null;

  focusTimeLimitMinutes?: number;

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

  url: {
    type: String,
    default: "",
  },

  text: {
    type: String,
    default: "",
  },

  note: {
    type: String,
    default: "",
  },

  summary: {
    type: String,
    default: "",
  },

  githubLink: {
    type: String,
    default: "",
  },

  previewLink: {
    type: String,
    default: "",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// ==============================
// TASK SCHEMA
// ==============================

const TaskSchema = new Schema<TaskI>(
  {
    // Multi tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    // Task type
    taskType: {
      type: String,
      enum: ["PERSONAL", "TEAM", "PROJECT"],
      required: true,
      default: "PERSONAL",
      index: true,
    },

    // Relations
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

    // Details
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

    // Creator
    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Assignment
    assignedToUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    workNotes: [
      {
        text: {
          type: String,
          default: "",
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Priority
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
      index: true,
    },

    // Status
    status: {
      type: String,
      enum: [
        "QUEUED",
        "COMMITTED",
        "IN_FOCUS",
        "PROOF_SUBMITTED",
        "VERIFIED",
        "REJECTED",
        "BLOCKED",
        "CLOSED",
      ],
      default: "QUEUED",
      index: true,
    },

    // Dates
    deadline: {
      type: Date,
      default: null,
      index: true,
    },

    committedAt: {
      type: Date,
      default: null,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    focusStoppedAt: {
      type: Date,
      default: null,
    },

    // Time
    expectedMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },

    actualMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Late tracking
    lateAt: {
      type: Date,
      default: null,
      index: true,
    },

    // Block system
    blockedAt: {
      type: Date,
      default: null,
    },

    blockReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    // Proof system
    proofRequired: {
      type: Boolean,
      default: false,
    },

    proofs: {
      type: [TaskProofSchema],
      default: [],
    },

    // Review
    reviewedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    qualityRating: {
      type: Number,
      default: null,
      min: 1,
      max: 5,
    },

    reviewNote: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    // AI
    aiSummary: {
      type: String,
      default: "",
    },

    aiRiskFlag: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Archive
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    focusSessionStartedAt: {
      type: Date,
      default: null,
    },

    focusTimeLimitMinutes: {
      type: Number,
      default: 45,
    },

    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// ==============================
// INDEXES
// ==============================

TaskSchema.index({
  companyId: 1,
  assignedToUserId: 1,
  status: 1,
});

TaskSchema.index({
  companyId: 1,
  projectId: 1,
});

TaskSchema.index({
  companyId: 1,
  assignedToTeamId: 1,
});

// ==============================
// MODEL
// ==============================

const Task =
  (models.Task as mongoose.Model<TaskI>) || model<TaskI>("Task", TaskSchema);

export default Task;
