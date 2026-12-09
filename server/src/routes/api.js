import express from "express";
import { AdminSettings } from "../models/AdminSettings.js";
import { Category } from "../models/Category.js";
import { Coupon } from "../models/Coupon.js";
import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { PaymentRecord } from "../models/PaymentRecord.js";
import { Product } from "../models/Product.js";
import { StockMovement } from "../models/StockMovement.js";
import { seedDatabase } from "../seedIfEmpty.js";

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function sanitizeSettings(doc) {
  if (!doc) return null;
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : { ...doc };
  delete obj.adminPassword;
  delete obj.key;
  return obj;
}

/**
 * Registers standard list, create, update-by-id, delete-by-id, and bulk-sync routes
 * for a Mongoose model keyed by `id`.
 */
function registerResourceRoutes(path, Model) {
  router.get(
    path,
    asyncHandler(async (_req, res) => {
      const items = await Model.find().sort({ createdAt: -1 });
      res.json(items.map((d) => d.toJSON()));
    }),
  );

  router.post(
    path,
    asyncHandler(async (req, res) => {
      const created = await Model.create(req.body);
      res.status(201).json(created.toJSON());
    }),
  );

  router.put(
    `${path}/:id`,
    asyncHandler(async (req, res) => {
      const updated = await Model.findOneAndUpdate(
        { id: req.params.id },
        req.body,
        { new: true, runValidators: true },
      );
      if (!updated) {
        return res.status(404).json({ error: `${Model.modelName} not found` });
      }
      return res.json(updated.toJSON());
    }),
  );

  router.delete(
    `${path}/:id`,
    asyncHandler(async (req, res) => {
      const deleted = await Model.findOneAndDelete({ id: req.params.id });
      if (!deleted) {
        return res.status(404).json({ error: `${Model.modelName} not found` });
      }
      return res.json({ deleted: true, id: req.params.id });
    }),
  );

  // Bulk sync endpoint used when AdminDashboard updates an entire collection array
  router.put(
    path,
    asyncHandler(async (req, res) => {
      const items = Array.isArray(req.body) ? req.body : req.body?.items;
      if (!Array.isArray(items)) {
        return res.status(400).json({ error: "Expected an array of items" });
      }
      await Model.deleteMany({});
      const inserted = items.length > 0 ? await Model.insertMany(items) : [];
      return res.json(inserted.map((d) => d.toJSON()));
    }),
  );
}

router.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "agrovoro-api" });
});

router.get(
  "/bootstrap",
  asyncHandler(async (_req, res) => {
    await seedDatabase({ force: false });

    const [
      products,
      categories,
      customers,
      orders,
      payments,
      coupons,
      stockMovements,
      settingsDoc,
    ] = await Promise.all([
      Product.find(),
      Category.find(),
      Customer.find().sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }),
      PaymentRecord.find().sort({ createdAt: -1 }),
      Coupon.find(),
      StockMovement.find().sort({ createdAt: -1 }),
      AdminSettings.findOne({ key: "default" }),
    ]);

    res.json({
      products: products.map((d) => d.toJSON()),
      categories: categories.map((d) => d.toJSON()),
      customers: customers.map((d) => d.toJSON()),
      orders: orders.map((d) => d.toJSON()),
      payments: payments.map((d) => d.toJSON()),
      coupons: coupons.map((d) => d.toJSON()),
      stockMovements: stockMovements.map((d) => d.toJSON()),
      settings: sanitizeSettings(settingsDoc),
    });
  }),
);

router.post(
  "/seed",
  asyncHandler(async (req, res) => {
    const force = Boolean(req.body?.force);
    const result = await seedDatabase({ force });
    res.json(result);
  }),
);

router.post(
  "/auth/customer",
  asyncHandler(async (req, res) => {
    const customer = req.body;
    if (!customer?.email) {
      return res.status(400).json({ error: "Customer email is required" });
    }
    const existing = await Customer.findOne({ email: customer.email.toLowerCase().trim() });
    if (existing) {
      return res.json(existing.toJSON());
    }
    const created = await Customer.create(customer);
    return res.status(201).json(created.toJSON());
  }),
);

router.post(
  "/auth/admin",
  asyncHandler(async (req, res) => {
    const { password } = req.body || {};
    const settings = await AdminSettings.findOne({ key: "default" });
    const expected = settings?.adminPassword || process.env.ADMIN_PASSWORD || "agrovoro@2026";
    if (password !== expected) {
      return res.status(401).json({ authenticated: false, error: "Invalid admin password" });
    }
    return res.json({ authenticated: true });
  }),
);

router.put(
  "/auth/admin/password",
  asyncHandler(async (req, res) => {
    const { password } = req.body || {};
    if (!password || typeof password !== "string" || password.trim().length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters" });
    }
    await AdminSettings.findOneAndUpdate(
      { key: "default" },
      { adminPassword: password.trim() },
      { upsert: true },
    );
    return res.json({ updated: true });
  }),
);

router.post(
  "/orders",
  asyncHandler(async (req, res) => {
    const orderInput = req.body;
    if (!orderInput || !Array.isArray(orderInput.items) || orderInput.items.length === 0) {
      return res.status(400).json({ error: "Order items are required" });
    }

    const today = new Date().toISOString().slice(0, 10);
    const id = orderInput.id || `AGV-2026-${Math.floor(8500 + Math.random() * 1400)}`;
    const trackingNumber =
      orderInput.trackingNumber || `IN-AGV-${Math.floor(7750000 + Math.random() * 90000)}`;

    const orderDoc = await Order.create({
      ...orderInput,
      id,
      orderDate: orderInput.orderDate || today,
      trackingNumber,
    });

    // Deduct product stock and record stock movements
    const stockMovementDocs = [];
    for (const item of orderInput.items) {
      await Product.findOneAndUpdate(
        { id: item.productId },
        { $inc: { stock: -Math.abs(item.quantity) } },
      );
      stockMovementDocs.push({
        id: `STK-${Date.now()}-${item.productId}`,
        productId: item.productId,
        productName: item.name,
        change: -Math.abs(item.quantity),
        reason: `Order ${id}`,
        date: today,
      });
    }
    if (stockMovementDocs.length > 0) {
      await StockMovement.insertMany(stockMovementDocs);
    }

    const paymentDoc = await PaymentRecord.create({
      id: `PAY-${Math.floor(9100 + Math.random() * 899)}`,
      orderId: id,
      customerName: orderInput.customerName,
      method: orderInput.paymentMethod,
      reference:
        orderInput.paymentMethod === "Cash on Delivery"
          ? "COD-PENDING"
          : `${orderInput.paymentMethod.toUpperCase().slice(0, 4)}-${Date.now().toString().slice(-8)}`,
      amount: orderInput.totalAmount,
      date: today,
      status: orderInput.paymentStatus,
    });

    if (orderInput.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: orderInput.couponCode.toUpperCase() },
        { $inc: { usedCount: 1 } },
      );
    }

    res.status(201).json({
      order: orderDoc.toJSON(),
      payment: paymentDoc.toJSON(),
      stockMovements: stockMovementDocs,
    });
  }),
);

router.patch(
  "/orders/:id/cancel",
  asyncHandler(async (req, res) => {
    const existing = await Order.findOne({ id: req.params.id });
    if (!existing) {
      return res.status(404).json({ error: "Order not found" });
    }
    const nextPaymentStatus =
      existing.paymentStatus === "Paid" ? "Refunded" : existing.paymentStatus;

    existing.status = "Cancelled";
    existing.paymentStatus = nextPaymentStatus;
    await existing.save();

    await PaymentRecord.findOneAndUpdate(
      { orderId: existing.id },
      { status: nextPaymentStatus },
    );

    res.json(existing.toJSON());
  }),
);

router.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    const doc = await AdminSettings.findOne({ key: "default" });
    res.json(sanitizeSettings(doc));
  }),
);

router.put(
  "/settings",
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    delete payload.adminPassword;
    delete payload.key;
    const updated = await AdminSettings.findOneAndUpdate(
      { key: "default" },
      payload,
      { new: true, upsert: true, runValidators: true },
    );
    res.json(sanitizeSettings(updated));
  }),
);

registerResourceRoutes("/products", Product);
registerResourceRoutes("/categories", Category);
registerResourceRoutes("/customers", Customer);
registerResourceRoutes("/orders", Order);
registerResourceRoutes("/payments", PaymentRecord);
registerResourceRoutes("/coupons", Coupon);
registerResourceRoutes("/stock-movements", StockMovement);

export default router;
