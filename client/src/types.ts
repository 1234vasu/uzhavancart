export type InterfaceMode = "customer" | "admin";

export type CustomerPage =
  | "home"
  | "categories"
  | "shop"
  | "product"
  | "auth"
  | "cart"
  | "checkout"
  | "orders"
  | "about"
  | "contact"
  | "wishlist";

export type AdminSection =
  | "overview"
  | "users"
  | "products"
  | "categories"
  | "orders"
  | "inventory"
  | "payments"
  | "coupons"
  | "analytics"
  | "settings";

export type OrderStatus =
  | "Confirmed"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type PaymentMethod = "UPI" | "Cash on Delivery" | "Bank Transfer";
export type PaymentStatus = "Paid" | "Pending" | "Refunded";

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  modelNumber: string;
  categoryId: string;
  categoryName: string;
  description: string;
  originalPrice: number;
  price: number;
  gstRate: number;
  rating: number;
  reviewCount: number;
  stock: number;
  minStock: number;
  material: string;
  dimensions: string;
  warranty: string;
  specifications: { label: string; value: string }[];
  images: string[];
  visible: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isSpecialOffer?: boolean;
  reviews: ProductReview[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
  subItems: string[];
  image: string;
  active: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  mobile: string;
  registeredAt: string;
  status: "Active" | "Inactive";
  state: string;
  district: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  mobile: string;
  email: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingCharge: number;
  gstAmount: number;
  totalAmount: number;
  orderDate: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  trackingNumber: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  customerName: string;
  method: PaymentMethod;
  reference: string;
  amount: number;
  date: string;
  status: PaymentStatus;
}

export interface Coupon {
  id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  change: number;
  reason: string;
  date: string;
}

export interface AdminSettings {
  adminName: string;
  adminEmail: string;
  companyName: string;
  phone: string;
  supportEmail: string;
  address: string;
  gstin: string;
  defaultGstRate: number;
  freeShippingThreshold: number;
  standardShippingCharge: number;
  lowStockAlerts: boolean;
  orderEmailNotifications: boolean;
}
