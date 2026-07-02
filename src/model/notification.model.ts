import mongoose from "mongoose";

interface NotificationI {
  _id?: mongoose.Types.ObjectId;

  companyId: mongoose.Types.ObjectId;

  receiverUserId: mongoose.Types.ObjectId;

  senderUserId?: mongoose.Types.ObjectId;

  taskId?: mongoose.Types.ObjectId;

  type:
    | "TASK_ASSIGNED"
    | "TASK_VERIFIED"
    | "TASK_REJECTED"
    | "TASK_PROOF_SUBMITTED"
    | "TASK_COMPLETED"
    | "TASK_OVERDUE"
    | "URGENT_MESSAGE"
    | "SYSTEM"
    | "PROJECT_APPROVAL_REQUEST";

  title: string;

  message: string;

  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";

  isRead: boolean;

  actionUrl?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

const NotificationSchema = new mongoose.Schema<NotificationI>(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    receiverUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    senderUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },

    type: {
      type: String,
      enum: [
        "TASK_ASSIGNED",
        "TASK_VERIFIED",
        "TASK_REJECTED",
        "TASK_PROOF_SUBMITTED",
        "TASK_COMPLETED",
        "TASK_OVERDUE",
        "URGENT_MESSAGE",
        "SYSTEM",
        "PROJECT_APPROVAL_REQUEST",
      ],
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      maxlength: 500,
    },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },

    actionUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Notification =
  (mongoose.models.Notification as mongoose.Model<NotificationI>) ||
  mongoose.model<NotificationI>("Notification", NotificationSchema);

export default Notification;
