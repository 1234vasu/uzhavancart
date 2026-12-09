import mongoose from "mongoose";
import { defaultSchemaOptions } from "./schemaOptions.js";

const productReviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    author: { type: String, required: true },
    location: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    date: { type: String, required: true },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    modelNumber: { type: String, required: true },
    categoryId: { type: String, required: true, index: true },
    categoryName: { type: String, required: true },
    description: { type: String, required: true },
    originalPrice: { type: Number, required: true },
    price: { type: Number, required: true },
    gstRate: { type: Number, required: true, default: 18 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    stock: { type: Number, required: true, default: 0 },
    minStock: { type: Number, required: true, default: 5 },
    material: { type: String, default: "" },
    dimensions: { type: String, default: "" },
    warranty: { type: String, default: "" },
    specifications: {
      type: [{ label: String, value: String }],
      default: [],
      _id: false,
    },
    images: { type: [String], default: [] },
    visible: { type: Boolean, default: true },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isSpecialOffer: { type: Boolean, default: false },
    reviews: { type: [productReviewSchema], default: [] },
  },
  defaultSchemaOptions,
);

export const Product = mongoose.model("Product", productSchema);
