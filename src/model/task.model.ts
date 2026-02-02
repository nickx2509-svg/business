import mongoose from "mongoose";
interface TaskI {
  _id?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  companyId: mongoose.Types.ObjectId;
  assigneeId: mongoose.Types.ObjectId;
  projectId?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  createdAt?: Date;
}

const TaskSchema = new mongoose.Schema<TaskI>(
  {
    // Task Title what need to be done
    title: {
      type: String,
      required: true,
      trim: true,
    },
    // Optional for extra info
    description: {
      type: String,
      default: "",
    },
    // which company belong this task
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    // who want to do this task assignee
    assigneeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // option for later project which project belong this task
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    // who created this task
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // what is the status of this task
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "DONE"],
      default: "TODO",
    },
  },
  { timestamps: true },
);

const Task = mongoose.models.Task || mongoose.model("Task", TaskSchema);

export default Task;
