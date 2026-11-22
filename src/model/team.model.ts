import { Schema, models, model } from "mongoose";

const teamSchema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    description: { type: String, default: "", trim: true, maxlength: 200 },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department", default: null },
    leadId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    status: { type: String, enum: ["ACTIVE", "ARCHIVED"], default: "ACTIVE" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

teamSchema.index({ companyId: 1, status: 1, name: 1 });
// One active team per name in a company (case-insensitive). The database enforces it.
teamSchema.index(
  { companyId: 1, name: 1 },
  { unique: true, partialFilterExpression: { status: "ACTIVE" }, collation: { locale: "en", strength: 2 } },
);

export default models.Team || model("Team", teamSchema);