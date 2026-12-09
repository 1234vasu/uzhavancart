import mongoose from "mongoose";
import { defaultSchemaOptions } from "./schemaOptions.js";

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    subItems: { type: [String], default: [] },
    image: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  defaultSchemaOptions,
);

export const Category = mongoose.model("Category", categorySchema);
