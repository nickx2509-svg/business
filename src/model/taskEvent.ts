import mongoose, { Schema, model, models } from "mongoose";
import { Model } from "mongoose";

// ==============================
// ✅ TYPES
// ==============================
export type TaskEventType =
  | "TASK_CREATED"
  | "TASK_ASSIGNED"
  | "TASK_COMMITTED"
  | "TASK_STARTED"
  | "TASK_UPDATED"
  | "TASK_FOCUS_STOPPED"
  | "TASK_BLOCKED"
  | "TASK_UNBLOCKED"
  | "TASK_PROOF_ADDED"
  | "TASK_COMPLETED"
  | "TASK_VERIFIED"
  | "TASK_REJECTED"
  | "TASK_CLOSED"
  | "TASK_ARCHIVED"
  | "TASK_LATE_TRIGGERED"
  | "AI_SUMMARY_GENERATED"
  | "AI_RISK_FLAGGED"
  | "AI_COACH_MESSAGE_SENT";

// ==============================
// ✅ INTERFACE
// ==============================
export interface TaskEventI {
  _id?: mongoose.Types.ObjectId;

  // Multi-tenant core
  companyId: mongoose.Types.ObjectId;

  // relations
  taskId: mongoose.Types.ObjectId;

  // Who did the action
  userId: mongoose.Types.ObjectId;

  // What happened
  type: TaskEventType;

  // readable message for UI timeline
  message?: string;

  // metadata (proof url, rating, reason, etc.)
  meta?: Record<string, any>;
  receiverUserId: mongoose.Types.ObjectId;

  // timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

// ==============================
// ✅ SCHEMA
// ==============================
const TaskEventSchema = new Schema<TaskEventI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: [
        "TASK_CREATED",
        "TASK_ASSIGNED",
        "TASK_COMMITTED",
        "TASK_STARTED",
        "TASK_FOCUS_STOPPED",
        "TASK_UPDATED",
        "TASK_BLOCKED",
        "TASK_UNBLOCKED",
        "TASK_PROOF_ADDED",
        "TASK_COMPLETED",
        "TASK_VERIFIED",
        "TASK_REJECTED",
        "TASK_CLOSED",
        "TASK_ARCHIVED",
        "TASK_LATE_TRIGGERED",
        "AI_SUMMARY_GENERATED",
        "AI_RISK_FLAGGED",
        "AI_COACH_MESSAGE_SENT",
      ],
      required: true,
      index: true,
    },

    message: {
      type: String,
      default: "",
      maxlength: 500,
    },

    meta: {
      type: Object,
      default: {},
    },
    receiverUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  { timestamps: true },
);

const TaskEvent: Model<TaskEventI> =
  (models.TaskEvent as Model<TaskEventI>) ||
  model<TaskEventI>("TaskEvent", TaskEventSchema);

export default TaskEvent;
