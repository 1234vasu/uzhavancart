import type {
  AdminSettings,
  Category,
  Coupon,
  Customer,
  Order,
  PaymentRecord,
  Product,
  StockMovement,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

export interface BootstrapPayload {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  orders: Order[];
  payments: PaymentRecord[];
  coupons: Coupon[];
  stockMovements: StockMovement[];
  settings: AdminSettings | null;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  bootstrap: () => request<BootstrapPayload>("/bootstrap"),

  placeOrder: (order: Order) =>
    request<{ order: Order; payment: PaymentRecord; stockMovements: StockMovement[] }>("/orders", {
      method: "POST",
      body: JSON.stringify(order),
    }),

  cancelOrder: (orderId: string) =>
    request<Order>(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: "PATCH",
    }),

  loginCustomer: (customer: Customer) =>
    request<Customer>("/auth/customer", {
      method: "POST",
      body: JSON.stringify(customer),
    }),

  verifyAdmin: (password: string) =>
    request<{ authenticated: boolean }>("/auth/admin", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),

  updateAdminPassword: (password: string) =>
    request<{ updated: boolean }>("/auth/admin/password", {
      method: "PUT",
      body: JSON.stringify({ password }),
    }),

  syncProducts: (products: Product[]) =>
    request<Product[]>("/products", { method: "PUT", body: JSON.stringify(products) }),

  syncCategories: (categories: Category[]) =>
    request<Category[]>("/categories", { method: "PUT", body: JSON.stringify(categories) }),

  syncCustomers: (customers: Customer[]) =>
    request<Customer[]>("/customers", { method: "PUT", body: JSON.stringify(customers) }),

  syncOrders: (orders: Order[]) =>
    request<Order[]>("/orders", { method: "PUT", body: JSON.stringify(orders) }),

  syncPayments: (payments: PaymentRecord[]) =>
    request<PaymentRecord[]>("/payments", { method: "PUT", body: JSON.stringify(payments) }),

  syncCoupons: (coupons: Coupon[]) =>
    request<Coupon[]>("/coupons", { method: "PUT", body: JSON.stringify(coupons) }),

  addStockMovement: (movement: StockMovement) =>
    request<StockMovement>("/stock-movements", {
      method: "POST",
      body: JSON.stringify(movement),
    }),

  updateSettings: (settings: AdminSettings) =>
    request<AdminSettings>("/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
};
