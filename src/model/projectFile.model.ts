import mongoose, { Schema, model, models } from "mongoose";

export interface ProjectFileI {
  companyId: mongoose.Types.ObjectId;

  projectId: mongoose.Types.ObjectId;

  uploadedByUserId: mongoose.Types.ObjectId;

  name: string;

  url: string;

  size?: number;

  mimeType?: string;

  createdAt?: Date;
}

const ProjectFileSchema = new Schema<ProjectFileI>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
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

export default models.ProjectFile ||
  model<ProjectFileI>("ProjectFile", ProjectFileSchema);
