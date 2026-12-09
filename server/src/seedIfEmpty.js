import { AdminSettings } from "./models/AdminSettings.js";
import { Category } from "./models/Category.js";
import { Coupon } from "./models/Coupon.js";
import { Customer } from "./models/Customer.js";
import { Order } from "./models/Order.js";
import { PaymentRecord } from "./models/PaymentRecord.js";
import { Product } from "./models/Product.js";
import { StockMovement } from "./models/StockMovement.js";
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_STOCK_MOVEMENTS,
} from "./data/seedData.js";

/**
 * Seeds MongoDB collections with initial Agrovoro data when empty,
 * or replaces all collections when `force` is true.
 */
export async function seedDatabase({ force = false } = {}) {
  if (force) {
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
      PaymentRecord.deleteMany({}),
      Coupon.deleteMany({}),
      StockMovement.deleteMany({}),
      AdminSettings.deleteMany({}),
    ]);
  }

  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0 && !force) {
    return { seeded: false };
  }

  await Promise.all([
    Product.insertMany(INITIAL_PRODUCTS),
    Category.insertMany(INITIAL_CATEGORIES),
    Customer.insertMany(INITIAL_CUSTOMERS),
    Order.insertMany(INITIAL_ORDERS),
    PaymentRecord.insertMany(INITIAL_PAYMENTS),
    Coupon.insertMany(INITIAL_COUPONS),
    StockMovement.insertMany(INITIAL_STOCK_MOVEMENTS),
    AdminSettings.findOneAndUpdate(
      { key: "default" },
      { ...INITIAL_SETTINGS, key: "default", adminPassword: process.env.ADMIN_PASSWORD || "agrovoro@2026" },
      { upsert: true, new: true },
    ),
  ]);

  return { seeded: true };
}
