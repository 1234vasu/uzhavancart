import { useEffect, useState } from "react";
import { api } from "./api/client";
import { AdminDashboard } from "./components/AdminDashboard";
import { CustomerStorefront } from "./components/CustomerStorefront";
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_STOCK_MOVEMENTS,
} from "./data/agrovoroData";
import type {
  AdminSettings,
  Category,
  Coupon,
  Customer,
  InterfaceMode,
  Order,
  PaymentRecord,
  Product,
  StockMovement,
} from "./types";

export default function App() {
  const [mode, setMode] = useState<InterfaceMode>("customer");
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(INITIAL_STOCK_MOVEMENTS);
  const [settings, setSettings] = useState<AdminSettings>(INITIAL_SETTINGS);
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPassword, setAdminPassword] = useState("agrovoro@2026");

  useEffect(() => {
    let active = true;
    api
      .bootstrap()
      .then((data) => {
        if (!active) return;
        if (data.products?.length) setProducts(data.products);
        if (data.categories?.length) setCategories(data.categories);
        if (data.customers?.length) setCustomers(data.customers);
        if (data.orders?.length) setOrders(data.orders);
        if (data.payments?.length) setPayments(data.payments);
        if (data.coupons?.length) setCoupons(data.coupons);
        if (data.stockMovements?.length) setStockMovements(data.stockMovements);
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {
        // Fallback to local initial seed data if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const persist = (promise: Promise<unknown>) => {
    promise.catch((err) => {
      console.error("Failed to sync with backend:", err);
    });
  };

  const handleUpdateProducts = (next: Product[]) => {
    setProducts(next);
    persist(api.syncProducts(next));
  };

  const handleUpdateCategories = (next: Category[]) => {
    setCategories(next);
    persist(api.syncCategories(next));
  };

  const handleUpdateCustomers = (next: Customer[]) => {
    setCustomers(next);
    persist(api.syncCustomers(next));
  };

  const handleUpdateOrders = (next: Order[]) => {
    setOrders(next);
    persist(api.syncOrders(next));
  };

  const handleUpdatePayments = (next: PaymentRecord[]) => {
    setPayments(next);
    persist(api.syncPayments(next));
  };

  const handleUpdateCoupons = (next: Coupon[]) => {
    setCoupons(next);
    persist(api.syncCoupons(next));
  };

  const handleAddStockMovement = (movement: StockMovement) => {
    setStockMovements((prev) => [movement, ...prev]);
    persist(api.addStockMovement(movement));
  };

  const handleUpdateSettings = (next: AdminSettings) => {
    setSettings(next);
    persist(api.updateSettings(next));
  };

  const handleUpdateAdminPassword = (nextPassword: string) => {
    setAdminPassword(nextPassword);
    persist(api.updateAdminPassword(nextPassword));
  };

  const handlePlaceOrder = (
    orderInput: Omit<Order, "id" | "orderDate" | "trackingNumber">,
  ): Order => {
    const today = new Date().toISOString().slice(0, 10);
    const id = `AGV-2026-${Math.floor(8500 + Math.random() * 1400)}`;
    const trackingNumber = `IN-AGV-${Math.floor(7750000 + Math.random() * 90000)}`;
    const newOrder: Order = {
      ...orderInput,
      id,
      orderDate: today,
      trackingNumber,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Deduct stock and record stock movement
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = orderInput.items.find((i) => i.productId === p.id);
        return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity) } : p;
      }),
    );
    setStockMovements((prev) => [
      ...orderInput.items.map((i) => ({
        id: `STK-${Date.now()}-${i.productId}`,
        productId: i.productId,
        productName: i.name,
        change: -i.quantity,
        reason: `Order ${id}`,
        date: today,
      })),
      ...prev,
    ]);

    // Add payment record
    setPayments((prev) => [
      {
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
      },
      ...prev,
    ]);

    persist(api.placeOrder(newOrder));
    return newOrder;
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Cancelled",
              paymentStatus: o.paymentStatus === "Paid" ? "Refunded" : o.paymentStatus,
            }
          : o,
      ),
    );
    persist(api.cancelOrder(orderId));
  };

  if (mode === "admin" && isAdminLoggedIn) {
    return (
      <AdminDashboard
        products={products}
        categories={categories}
        customers={customers}
        orders={orders}
        payments={payments}
        coupons={coupons}
        stockMovements={stockMovements}
        settings={settings}
        onUpdateProducts={handleUpdateProducts}
        onUpdateCategories={handleUpdateCategories}
        onUpdateCustomers={handleUpdateCustomers}
        onUpdateOrders={handleUpdateOrders}
        onUpdatePayments={handleUpdatePayments}
        onUpdateCoupons={handleUpdateCoupons}
        onAddStockMovement={handleAddStockMovement}
        onUpdateSettings={handleUpdateSettings}
        onUpdateAdminPassword={handleUpdateAdminPassword}
        onBackToStorefront={() => setMode("customer")}
        onLogoutAdmin={() => {
          setIsAdminLoggedIn(false);
          setMode("customer");
        }}
      />
    );
  }

  return (
    <CustomerStorefront
      products={products}
      categories={categories}
      customers={customers}
      coupons={coupons}
      orders={orders}
      settings={settings}
      currentCustomer={currentCustomer}
      isAdminLoggedIn={isAdminLoggedIn}
      adminPassword={adminPassword}
      onLoginCustomer={(c) => {
        setIsAdminLoggedIn(false);
        setCurrentCustomer(c);
        setCustomers((prev) =>
          prev.some((x) => x.email.toLowerCase() === c.email.toLowerCase()) ? prev : [c, ...prev],
        );
        persist(api.loginCustomer(c));
      }}
      onLoginAdmin={() => {
        setCurrentCustomer(null);
        setIsAdminLoggedIn(true);
        setMode("admin");
      }}
      onLogoutCustomer={() => setCurrentCustomer(null)}
      onLogoutAdmin={() => {
        setIsAdminLoggedIn(false);
        setMode("customer");
      }}
      onPlaceOrder={handlePlaceOrder}
      onCancelOrder={handleCancelOrder}
      onSwitchToAdmin={() => {
        if (isAdminLoggedIn) {
          setMode("admin");
        }
      }}
    />
  );
}
