import { Schema, models, model } from "mongoose";
const s = new Schema({ name: String, email: String, company: String, size: String, message: { type: String, maxlength: 2000 } }, { timestamps: { createdAt: true, updatedAt: false } });
export default models.Lead || model("Lead", s);