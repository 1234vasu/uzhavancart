import mongoose from "mongoose";
import { defaultSchemaOptions } from "./schemaOptions.js";

const adminSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    adminName: { type: String, required: true },
    adminEmail: { type: String, required: true },
    adminPassword: { type: String, default: "agrovoro@2026" },
    companyName: { type: String, required: true },
    phone: { type: String, required: true },
    supportEmail: { type: String, required: true },
    address: { type: String, required: true },
    gstin: { type: String, required: true },
    defaultGstRate: { type: Number, default: 18 },
    freeShippingThreshold: { type: Number, default: 25000 },
    standardShippingCharge: { type: Number, default: 850 },
    lowStockAlerts: { type: Boolean, default: true },
    orderEmailNotifications: { type: Boolean, default: true },
  },
  defaultSchemaOptions,
);

export const AdminSettings = mongoose.model("AdminSettings", adminSettingsSchema);
