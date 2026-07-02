import mongoose, { Schema, model, models } from "mongoose";

export interface ProjectLinkI {
  companyId: mongoose.Types.ObjectId;

  projectId: mongoose.Types.ObjectId;

  createdByUserId: mongoose.Types.ObjectId;

  title: string;

  url: string;

  type: "GITHUB" | "FIGMA" | "NOTION" | "PRODUCTION" | "OTHER";
}

const ProjectLinkSchema = new Schema<ProjectLinkI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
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

export default models.ProjectLink ||
  model<ProjectLinkI>("ProjectLink", ProjectLinkSchema);
