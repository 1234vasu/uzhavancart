import mongoose from "mongoose";
import { defaultSchemaOptions } from "./schemaOptions.js";

const customerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    mobile: { type: String, required: true },
    registeredAt: { type: String, required: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    state: { type: String, default: "" },
    district: { type: String, default: "" },
  },
  defaultSchemaOptions,
);

export const Customer = mongoose.model("Customer", customerSchema);
