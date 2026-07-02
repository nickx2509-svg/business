import mongoose, { Schema, model, models } from "mongoose";

export interface ProjectMemberI {
  projectId: mongoose.Types.ObjectId;

  userId: mongoose.Types.ObjectId;

  assignedByUserId: mongoose.Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

const ProjectMemberSchema = new Schema<ProjectMemberI>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    assignedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const ProjectMember =
  (models.ProjectMember as mongoose.Model<ProjectMemberI>) ||
  model<ProjectMemberI>("ProjectMember", ProjectMemberSchema);

export default ProjectMember;
