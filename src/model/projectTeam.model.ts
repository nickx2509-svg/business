import mongoose, { Schema, model, models } from "mongoose";

export interface ProjectTeamI {
  projectId: mongoose.Types.ObjectId;

  teamId: mongoose.Types.ObjectId;

  assignedByUserId: mongoose.Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

const ProjectTeamSchema = new Schema<ProjectTeamI>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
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

const ProjectTeam =
  (models.ProjectTeam as mongoose.Model<ProjectTeamI>) ||
  model<ProjectTeamI>("ProjectTeam", ProjectTeamSchema);

export default ProjectTeam;
