import mongoose from "mongoose";
interface TeamI {
  _id?: mongoose.Types.ObjectId;
  companyId: mongoose.Types.ObjectId;
  name: string;
  managerId: mongoose.Types.ObjectId;
  createdAt?: Date;
  description?: string;
}

const teamSchema = new mongoose.Schema<TeamI>(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
    },
  },
  { timestamps: true },
);

const Team = mongoose.models.Team || mongoose.model("Team", teamSchema);
export default Team;
