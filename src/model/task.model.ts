import mongoose, { Schema, model, models } from "mongoose";

// ==============================
// ✅ TYPES
// ==============================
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
// ✅ PROOF INTERFACE
// ==============================
export interface TaskProofI {
  type: ProofType;
  url?: string; // for IMAGE/FILE/VOICE
  text?: string; // for TEXT proof or transcript
  note?: string;
  createdAt?: Date;
}

// ==============================
// ✅ MAIN TASK INTERFACE
// ==============================
export interface TaskI {
  _id?: mongoose.Types.ObjectId;

  // Multi-tenant core
  companyId: mongoose.Types.ObjectId;

  // Project relation (optional)
  projectId?: mongoose.Types.ObjectId | null;

  // Task details
  title: string;
  description?: string;

  // Who created
  createdByUserId: mongoose.Types.ObjectId;

  // Assignment
  assignedToUserId?: mongoose.Types.ObjectId | null;
  assignedToTeamId?: mongoose.Types.ObjectId | null;

  // Priority + Status
  priority: TaskPriority;
  status: TaskStatus;

  // Deadlines & time
  deadline?: Date | null;
  committedAt?: Date | null;
  startedAt?: Date | null;
  endedAt?: Date | null;

  expectedMinutes?: number;
  actualMinutes?: number;

  // Late tracking (NOT a status)
  lateAt?: Date | null;

  // Blocked system
  blockedAt?: Date | null;
  blockReason?: string;

  // Proof system
  proofRequired?: boolean;
  proofs?: TaskProofI[];

  // Review / verification system
  reviewedByUserId?: mongoose.Types.ObjectId | null;
  qualityRating?: number | null; // 1-5
  reviewNote?: string;

  // AI system
  aiSummary?: string;
  aiRiskFlag?: boolean;

  // Archive / delete system
  isArchived?: boolean;
  focusStoppedAt?: Date;

  // timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

// ==============================
// ✅ PROOF SCHEMA
// ==============================
const TaskProofSchema = new Schema<TaskProofI>(
  {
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

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

// ==============================
// ✅ TASK SCHEMA
// ==============================
const TaskSchema = new Schema<TaskI>(
  {
    // Multi tenant core
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    // Optional project relation
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true,
    },

    // Task details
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

    assignedToTeamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
      index: true,
    },

    // Priority
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
      index: true,
    },

    // Status (clean state machine)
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

    // Deadline & time tracking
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

    expectedMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    focusStoppedAt:{
      type:Date,
      required:false
    },

    actualMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Late tracking (NOT status)
    lateAt: {
      type: Date,
      default: null,
      index: true,
    },

    // Blocked system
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

    // Review system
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

    // AI fields
    aiSummary: {
      type: String,
      default: "",
    },

    aiRiskFlag: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Soft delete / archive
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true },
);

// ==============================
// ✅ MODEL EXPORT
// ==============================
const Task = models.Task || model<TaskI>("Task", TaskSchema);

export default Task;
