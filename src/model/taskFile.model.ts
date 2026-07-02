// model/taskFile.model.ts

import mongoose, { Schema, model, models } from "mongoose";

export interface TaskFileI {
  companyId: mongoose.Types.ObjectId;

  taskId: mongoose.Types.ObjectId;

  uploadedByUserId: mongoose.Types.ObjectId;

  name: string;

  url: string;

  size?: number;

  mimeType?: string;

  createdAt?: Date;
}

const TaskFileSchema = new Schema<TaskFileI>(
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

    uploadedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    url: {
      type: String,
      required: true,
    },

    size: Number,

    mimeType: String,
  },
  {
    timestamps: true,
  },
);

const TaskFile =
  models.TaskFile || model<TaskFileI>("TaskFile", TaskFileSchema);

export default TaskFile;
