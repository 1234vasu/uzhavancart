import mongoose from "mongoose";
import { defaultSchemaOptions } from "./schemaOptions.js";

const stockMovementSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    productId: { type: String, required: true, index: true },
    productName: { type: String, required: true },
    change: { type: Number, required: true },
    reason: { type: String, required: true },
    date: { type: String, required: true },
  },
  defaultSchemaOptions,
);

export const StockMovement = mongoose.model("StockMovement", stockMovementSchema);
