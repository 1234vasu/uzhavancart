import mongoose from "mongoose";
import { defaultSchemaOptions } from "./schemaOptions.js";

const paymentRecordSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    method: {
      type: String,
      enum: ["UPI", "Cash on Delivery", "Bank Transfer"],
      required: true,
    },
    reference: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: String, required: true },
    status: {
      type: String,
      enum: ["Paid", "Pending", "Refunded"],
      default: "Pending",
    },
  },
  defaultSchemaOptions,
);

export const PaymentRecord = mongoose.model("PaymentRecord", paymentRecordSchema);
