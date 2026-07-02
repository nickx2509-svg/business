import mongoose, { Schema, model, models } from "mongoose";

export interface TaskLinkI {
  companyId: mongoose.Types.ObjectId;
  taskId: mongoose.Types.ObjectId;
  createdByUserId: mongoose.Types.ObjectId;

  title: string;
  url: string;

  type: "GITHUB" | "FIGMA" | "NOTION" | "PRODUCTION" | "OTHER";
}

const TaskLinkSchema = new Schema<TaskLinkI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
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
    },

    url: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["GITHUB", "FIGMA", "NOTION", "PRODUCTION", "OTHER"],
      default: "OTHER",
    },
  },
  {
    timestamps: true,
  },
);

export default models.TaskLink || model<TaskLinkI>("TaskLink", TaskLinkSchema);
