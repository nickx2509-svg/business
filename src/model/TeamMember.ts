import mongoose from "mongoose";
interface TeamMemberI {
  _id?: mongoose.Types.ObjectId;
  companyId: mongoose.Types.ObjectId;
  teamId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  jobTitle?: string;

  createdAt?: Date;
}
const TeamMemberSchema = new mongoose.Schema<TeamMemberI>(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    jobTitle: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

const TeamMember =
  (mongoose.models.TeamMember as mongoose.Model<TeamMemberI>) ||
  mongoose.model<TeamMemberI>("TeamMember", TeamMemberSchema);
export default TeamMember;
