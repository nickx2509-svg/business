import { Schema, models, model } from "mongoose";

const departmentSchema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    description: { type: String, default: "", trim: true, maxlength: 200 },
    headId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

// No two departments with the same name in one company (case-insensitive). The database enforces it.
departmentSchema.index({ companyId: 1, name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

export default models.Department || model("Department", departmentSchema);