import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  Edit3,
  FileSpreadsheet,
  FolderTree,
  ImagePlus,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Printer,
  Search,
  Settings as SettingsIcon,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { DAILY_SALES_SERIES, MONTHLY_REVENUE_SERIES, formatINR } from "../data/agrovoroData";
import { downloadCSVReport } from "../utils/invoice";
import type {
  AdminSection,
  AdminSettings,
  Category,
  Coupon,
  Customer,
  Order,
  OrderStatus,
  PaymentRecord,
  Product,
  StockMovement,
} from "../types";
import { Logo } from "./Logo";

interface AdminDashboardProps {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  orders: Order[];
  payments: PaymentRecord[];
  coupons: Coupon[];
  stockMovements: StockMovement[];
  settings: AdminSettings;
  onUpdateProducts: (next: Product[]) => void;
  onUpdateCategories: (next: Category[]) => void;
  onUpdateCustomers: (next: Customer[]) => void;
  onUpdateOrders: (next: Order[]) => void;
  onUpdatePayments: (next: PaymentRecord[]) => void;
  onUpdateCoupons: (next: Coupon[]) => void;
  onAddStockMovement: (movement: StockMovement) => void;
  onUpdateSettings: (next: AdminSettings) => void;
  onUpdateAdminPassword: (nextPassword: string) => void;
  onBackToStorefront: () => void;
  onLogoutAdmin: () => void;
}

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export function AdminDashboard({
  products,
  categories,
  customers,
  orders,
  payments,
  coupons,
  stockMovements,
  settings,
  onUpdateProducts,
  onUpdateCategories,
  onUpdateCustomers,
  onUpdateOrders,
  onUpdatePayments,
  onUpdateCoupons,
  onAddStockMovement,
  onUpdateSettings,
  onUpdateAdminPassword,
  onBackToStorefront,
  onLogoutAdmin,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Users state
  const [userSearch, setUserSearch] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [userPage, setUserPage] = useState(1);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Product form modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState("");
  const productFileInputRef = useRef<HTMLInputElement | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    categoryName: categories[0]?.name || "Hand Farming Tools",
    brand: "UzhavanKart Pro",
    modelNumber: "",
    images: [] as string[],
    originalPrice: "999",
    price: "749",
    gstRate: "12",
    stock: "25",
    material: "Forged Steel",
    dimensions: "35 cm x 12 cm",
    warranty: "1 Year Warranty",
    specsText: "Weight: 1.2 kg",
    visible: true,
  });

  // Category modal
  const [catForm, setCatForm] = useState({
    id: "",
    name: "",
    description: "",
    image:
      "https://images.unsplash.com/photo-1705113998946-1eefc7961c24?auto=format&fit=crop&w=900&q=85",
    active: true,
  });
  const [catModalOpen, setCatModalOpen] = useState(false);

  // Order detail modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Coupon modal
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [couponForm, setCouponForm] = useState<Coupon>({
    id: "",
    code: "",
    type: "percentage",
    value: 10,
    minOrderAmount: 999,
    maxDiscount: 500,
    expiryDate: "2026-12-31",
    usageLimit: 200,
    usedCount: 0,
    active: true,
  });

  // Analytics filter
  const [analyticsPeriod, setAnalyticsPeriod] = useState<"monthly" | "yearly" | "custom">(
    "monthly",
  );

  // Settings password
  const [newAdminPassword, setNewAdminPassword] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((s, o) => s + o.totalAmount, 0);
    const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= p.minStock);
    const outOfStockProducts = products.filter((p) => p.stock <= 0);
    const pendingOrders = orders.filter(
      (o) => o.status === "Confirmed" || o.status === "Processing",
    );
    const inventoryValuation = products.reduce((s, p) => s + p.price * p.stock, 0);
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);
    return {
      totalRevenue,
      lowStockProducts,
      outOfStockProducts,
      pendingOrders,
      inventoryValuation,
      totalUnits,
    };
  }, [orders, products]);

  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "users", label: "User Management", icon: Users },
    { id: "products", label: "Product Management", icon: Package },
    { id: "categories", label: "Category Management", icon: FolderTree },
    { id: "orders", label: "Order Management", icon: ShoppingBag },
    { id: "inventory", label: "Inventory Management", icon: Box },
    { id: "payments", label: "Payment Management", icon: CreditCard },
    { id: "coupons", label: "Coupon Management", icon: Tag },
    { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  const openAddProduct = () => {
    setEditingProduct(null);
    setIsDraggingImage(false);
    setImageUploadError("");
    setProductForm({
      name: "",
      description: "",
      categoryName: categories[0]?.name || "Hand Farming Tools",
      brand: "UzhavanKart Pro",
      modelNumber: `AGV-${Math.floor(100 + Math.random() * 899)}`,
      images: [],
      originalPrice: "999",
      price: "749",
      gstRate: "12",
      stock: "30",
      material: "Tempered Carbon Steel",
      dimensions: "40 cm x 14 cm",
      warranty: "1 Year Replacement Warranty",
      specsText: "Weight: 1.1 kg",
      visible: true,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setIsDraggingImage(false);
    setImageUploadError("");
    setProductForm({
      name: p.name,
      description: p.description,
      categoryName: p.categoryName,
      brand: p.brand,
      modelNumber: p.modelNumber,
      images: [...p.images],
      originalPrice: String(p.originalPrice),
      price: String(p.price),
      gstRate: String(p.gstRate),
      stock: String(p.stock),
      material: p.material,
      dimensions: p.dimensions,
      warranty: p.warranty,
      specsText: p.specifications.map((s) => `${s.label}: ${s.value}`).join("\n"),
      visible: p.visible,
    });
    setProductModalOpen(true);
  };

  const handleProductImageFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    if (validFiles.length === 0) {
      setImageUploadError("Please select valid image files (JPG, PNG, WEBP, GIF).");
      return;
    }
    if (validFiles.length < files.length) {
      setImageUploadError("Some non-image files were skipped.");
    } else {
      setImageUploadError("");
    }

    try {
      const dataUrls = await Promise.all(
        validFiles.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ""));
              reader.onerror = () => reject(new Error("Failed to read file"));
              reader.readAsDataURL(file);
            }),
        ),
      );
      setProductForm((prev) => ({
        ...prev,
        images: [...prev.images, ...dataUrls.filter(Boolean)],
      }));
    } catch {
      setImageUploadError("Could not read one or more selected images. Please try again.");
    }
  };

  const removeProductImage = (index: number) => {
    setProductForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const setPrimaryProductImage = (index: number) => {
    if (index === 0) return;
    setProductForm((prev) => {
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  };

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (productForm.images.length === 0) {
      setImageUploadError("Please upload at least one product image.");
      return;
    }
    const cat = categories.find((c) => c.name === productForm.categoryName) || categories[0];
    const images = productForm.images;
    const specifications = productForm.specsText
      .split("\n")
      .map((line) => {
        const [label, ...rest] = line.split(":");
        return label && rest.length ? { label: label.trim(), value: rest.join(":").trim() } : null;
      })
      .filter(Boolean) as { label: string; value: string }[];

    if (editingProduct) {
      onUpdateProducts(
        products.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                name: productForm.name,
                description: productForm.description,
                categoryId: cat.id,
                categoryName: cat.name,
                brand: productForm.brand,
                modelNumber: productForm.modelNumber,
                images: images.length ? images : p.images,
                originalPrice: Number(productForm.originalPrice),
                price: Number(productForm.price),
                gstRate: Number(productForm.gstRate),
                stock: Number(productForm.stock),
                material: productForm.material,
                dimensions: productForm.dimensions,
                warranty: productForm.warranty,
                specifications,
                visible: productForm.visible,
              }
            : p,
        ),
      );
      notify(`Updated product "${productForm.name}"`);
    } else {
      const newProduct: Product = {
        id: `prd-${Date.now().toString().slice(-4)}`,
        name: productForm.name,
        description: productForm.description,
        categoryId: cat.id,
        categoryName: cat.name,
        brand: productForm.brand,
        modelNumber: productForm.modelNumber,
        images: images.length
          ? images
          : [
              "https://images.unsplash.com/photo-1596277922657-f80257171aec?auto=format&fit=crop&w=900&q=85",
            ],
        originalPrice: Number(productForm.originalPrice),
        price: Number(productForm.price),
        gstRate: Number(productForm.gstRate),
        rating: 4.7,
        reviewCount: 1,
        stock: Number(productForm.stock),
        minStock: 10,
        material: productForm.material,
        dimensions: productForm.dimensions,
        warranty: productForm.warranty,
        specifications,
        visible: productForm.visible,
        isNewArrival: true,
        reviews: [],
      };
      onUpdateProducts([newProduct, ...products]);
      notify(`Added new product "${newProduct.name}"`);
    }
    setProductModalOpen(false);
  };

  const filteredUsers = customers.filter((c) => {
    if (userStatusFilter !== "All" && c.status !== userStatusFilter) return false;
    if (
      userSearch &&
      !`${c.name} ${c.email} ${c.mobile} ${c.id}`.toLowerCase().includes(userSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });
  const paginatedUsers = filteredUsers.slice((userPage - 1) * 4, userPage * 4);

  return (
    <div className="flex min-h-screen bg-[#F8F7F0] text-[#263238]">
      {toast && (
        <div className="animate-pop fixed right-4 top-20 z-50 flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#8BC34A]" />
          {toast}
        </div>
      )}

      {/* Mobile Sidebar Drawer Overlay */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex flex-col bg-[#1B5E20] text-white transition-all duration-300 lg:static ${
          mobileDrawerOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${sidebarCollapsed ? "lg:w-20" : "w-64"}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/15 px-4">
          <Logo inverted compact={sidebarCollapsed} onClick={() => setSection("overview")} />
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:block"
            aria-label="Collapse Sidebar"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="rounded-lg p-1.5 text-white/80 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileDrawerOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-all ${
                  active
                    ? "bg-[#8BC34A] font-bold text-[#1B5E20] shadow-sm"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/15 p-3 space-y-1">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-white/85 hover:bg-white/10"
          >
            <Store className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>View Storefront</span>}
          </button>
          <button
            type="button"
            onClick={onLogoutAdmin}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-red-200 hover:bg-red-500/20"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Navbar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#e5e2d5] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="rounded-lg p-2 text-[#263238] hover:bg-[#F8F7F0] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-1.5 w-64">
              <Search className="h-4 w-4 text-[#795548]" />
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search orders, tools, users..."
                className="ml-2 w-full bg-transparent text-xs outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-xl border border-[#e5e2d5] p-2 hover:bg-[#F8F7F0]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4 text-[#263238]" />
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#795548] text-[10px] font-bold text-white">
                  {stats.lowStockProducts.length + stats.outOfStockProducts.length}
                </span>
              </button>
              {showNotifications && (
                <div className="animate-pop absolute right-0 mt-2 w-72 rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-xl">
                  <div className="font-heading text-xs font-bold text-[#1B5E20]">
                    Inventory & Order Alerts
                  </div>
                  <div className="mt-2 space-y-2 text-xs">
                    {stats.outOfStockProducts.map((p) => (
                      <div key={p.id} className="rounded-lg bg-red-50 p-2 text-red-700">
                        Out of stock: <strong>{p.name}</strong>
                      </div>
                    ))}
                    {stats.lowStockProducts.map((p) => (
                      <div key={p.id} className="rounded-lg bg-amber-50 p-2 text-amber-800">
                        Low stock ({p.stock} left): <strong>{p.name}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 rounded-xl border border-[#e5e2d5] px-3 py-1.5 text-xs font-semibold hover:bg-[#F8F7F0]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B5E20] text-[10px] font-bold text-white">
                  VD
                </span>
                <span className="hidden sm:inline">{settings.adminName}</span>
              </button>
              {showProfileMenu && (
                <div className="animate-pop absolute right-0 mt-2 w-48 rounded-xl border border-[#e5e2d5] bg-white p-2 shadow-xl text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSection("settings");
                      setShowProfileMenu(false);
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left hover:bg-[#F8F7F0]"
                  >
                    Admin Settings
                  </button>
                  <button
                    type="button"
                    onClick={onBackToStorefront}
                    className="block w-full rounded-lg px-3 py-2 text-left hover:bg-[#F8F7F0]"
                  >
                    View Customer Website
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onLogoutAdmin();
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {/* 15. DASHBOARD OVERVIEW */}
          {section === "overview" && (
            <div className="animate-fade-up space-y-6">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#263238]">
                  Dashboard Overview
                </h1>
                <p className="text-xs text-slate-600">
                  Real-time UzhavanKart sales, inventory valuation, and order activity in INR (₹).
                </p>
              </div>

              {/* 6 Summary Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {[
                  {
                    label: "Total Revenue",
                    value: formatINR(stats.totalRevenue + 412000),
                    icon: IndianRupee,
                    tone: "bg-[#1B5E20]/10 text-[#1B5E20]",
                  },
                  {
                    label: "Total Orders",
                    value: String(orders.length + 165),
                    icon: ShoppingBag,
                    tone: "bg-[#8BC34A]/20 text-[#1B5E20]",
                  },
                  {
                    label: "Total Customers",
                    value: String(customers.length),
                    icon: Users,
                    tone: "bg-[#795548]/10 text-[#795548]",
                  },
                  {
                    label: "Total Products",
                    value: String(products.length),
                    icon: Package,
                    tone: "bg-slate-100 text-[#263238]",
                  },
                  {
                    label: "Low Stock",
                    value: String(stats.lowStockProducts.length + stats.outOfStockProducts.length),
                    icon: AlertTriangle,
                    tone: "bg-amber-100 text-amber-800",
                  },
                  {
                    label: "Pending Orders",
                    value: String(stats.pendingOrders.length),
                    icon: Box,
                    tone: "bg-blue-50 text-blue-700",
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-sm transition-transform hover:-translate-y-0.5"
                  >
                    <div className={`inline-flex rounded-xl p-2 ${card.tone}`}>
                      <card.icon className="h-4 w-4" />
                    </div>
                    <div className="mt-3 text-xs text-slate-500">{card.label}</div>
                    <div className="font-heading mt-0.5 text-xl font-bold text-[#263238]">
                      {card.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-sm font-bold text-[#263238]">
                      Monthly Revenue (₹)
                    </h2>
                    <span className="text-xs font-semibold text-[#1B5E20]">+13.2% MoM</span>
                  </div>
                  <div className="mt-6 flex h-44 items-end gap-3">
                    {MONTHLY_REVENUE_SERIES.map((m) => (
                      <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-[#1B5E20]">
                          {formatINR(m.revenue)}
                        </span>
                        <div
                          className="w-full rounded-t-lg bg-[#1B5E20] transition-all duration-500 hover:bg-[#8BC34A]"
                          style={{ height: `${Math.round((m.revenue / 420000) * 120)}px` }}
                        />
                        <span className="text-xs text-slate-500">{m.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-sm font-bold text-[#263238]">
                      Daily Sales (₹)
                    </h2>
                    <span className="text-xs font-semibold text-[#795548]">Last 7 Days</span>
                  </div>
                  <div className="mt-6 flex h-44 items-end gap-3">
                    {DAILY_SALES_SERIES.map((d) => (
                      <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-[#795548]">
                          {formatINR(d.amount)}
                        </span>
                        <div
                          className="w-full rounded-t-lg bg-[#795548] transition-all duration-500 hover:bg-[#8BC34A]"
                          style={{ height: `${Math.round((d.amount / 40000) * 120)}px` }}
                        />
                        <span className="text-xs text-slate-500">{d.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders & Low Stock Alerts */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-5 lg:col-span-7">
                  <h2 className="font-heading text-sm font-bold text-[#263238]">Recent Orders</h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#e5e2d5] text-slate-500">
                          <th className="py-2">Order ID</th>
                          <th className="py-2">Customer</th>
                          <th className="py-2">Amount</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((o) => (
                          <tr key={o.id} className="border-b border-[#f0ede3]">
                            <td className="py-2.5 font-semibold text-[#1B5E20]">{o.id}</td>
                            <td className="py-2.5">{o.customerName}</td>
                            <td className="py-2.5 font-semibold">{formatINR(o.totalAmount)}</td>
                            <td className="py-2.5">{o.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-5 lg:col-span-5">
                  <h2 className="font-heading text-sm font-bold text-[#263238]">
                    Low Stock & Top-Selling Tools
                  </h2>
                  <div className="mt-3 space-y-2 text-xs">
                    {stats.outOfStockProducts.concat(stats.lowStockProducts).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl bg-[#F8F7F0] px-3 py-2"
                      >
                        <span className="font-medium truncate pr-2">{p.name}</span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${
                            p.stock === 0
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {p.stock === 0 ? "Out of Stock" : `${p.stock} left`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 16. USER MANAGEMENT */}
          {section === "users" && (
            <div className="animate-fade-up space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-heading text-2xl font-bold">User Management</h1>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search customers..."
                    className="rounded-xl border border-[#d8d5c5] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <select
                    value={userStatusFilter}
                    onChange={(e) =>
                      setUserStatusFilter(e.target.value as "All" | "Active" | "Inactive")
                    }
                    className="rounded-xl border border-[#d8d5c5] bg-white px-3 py-2 text-xs"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-sm">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e2d5] text-slate-500">
                      <th className="py-2.5">Customer ID</th>
                      <th className="py-2.5">Name</th>
                      <th className="py-2.5">Email</th>
                      <th className="py-2.5">Mobile</th>
                      <th className="py-2.5">Registered</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.map((c) => (
                      <tr key={c.id} className="border-b border-[#f0ede3]">
                        <td className="py-3 font-semibold text-[#1B5E20]">{c.id}</td>
                        <td className="py-3 font-medium">{c.name}</td>
                        <td className="py-3">{c.email}</td>
                        <td className="py-3">{c.mobile}</td>
                        <td className="py-3">{c.registeredAt}</td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                              c.status === "Active"
                                ? "bg-emerald-50 text-[#1B5E20]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingCustomer(c)}
                            className="rounded-lg border border-[#d8d5c5] px-2.5 py-1 hover:border-[#1B5E20]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCustomers(customers.filter((x) => x.id !== c.id));
                              notify(`Removed customer ${c.name}`);
                            }}
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Page {userPage} of {Math.max(1, Math.ceil(filteredUsers.length / 4))}
                  </span>
                  <div className="space-x-2">
                    <button
                      type="button"
                      disabled={userPage <= 1}
                      onClick={() => setUserPage((p) => p - 1)}
                      className="rounded-lg border px-3 py-1 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={userPage * 4 >= filteredUsers.length}
                      onClick={() => setUserPage((p) => p + 1)}
                      className="rounded-lg border px-3 py-1 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 17. PRODUCT MANAGEMENT */}
          {section === "products" && (
            <div className="animate-fade-up space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-heading text-2xl font-bold">Product Management</h1>
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#134417]"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-sm">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e2d5] text-slate-500">
                      <th className="py-2.5">Product</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5">MRP / Selling (₹)</th>
                      <th className="py-2.5">GST</th>
                      <th className="py-2.5">Stock</th>
                      <th className="py-2.5">Visibility</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products
                      .filter((p) =>
                        globalSearch
                          ? p.name.toLowerCase().includes(globalSearch.toLowerCase())
                          : true,
                      )
                      .map((p) => (
                        <tr key={p.id} className="border-b border-[#f0ede3]">
                          <td className="py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.images[0]}
                                alt=""
                                className="h-10 w-10 rounded-lg object-cover"
                              />
                              <div>
                                <div className="font-semibold text-[#263238]">{p.name}</div>
                                <div className="text-[11px] text-slate-500">
                                  {p.brand} · {p.modelNumber}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3">{p.categoryName}</td>
                          <td className="py-3">
                            <span className="font-bold text-[#1B5E20]">{formatINR(p.price)}</span>{" "}
                            <del className="text-slate-400">{formatINR(p.originalPrice)}</del>
                          </td>
                          <td className="py-3">{p.gstRate}%</td>
                          <td className="py-3 font-semibold">{p.stock}</td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateProducts(
                                  products.map((x) =>
                                    x.id === p.id ? { ...x, visible: !x.visible } : x,
                                  ),
                                );
                                notify(`${p.name} is now ${p.visible ? "Hidden" : "Visible"}`);
                              }}
                              className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                p.visible
                                  ? "bg-emerald-50 text-[#1B5E20]"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {p.visible ? "Visible" : "Hidden"}
                            </button>
                          </td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 hover:border-[#1B5E20]"
                            >
                              <Edit3 className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateProducts(products.filter((x) => x.id !== p.id));
                                notify(`Deleted "${p.name}"`);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-red-600"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 18. CATEGORY MANAGEMENT */}
          {section === "categories" && (
            <div className="animate-fade-up space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl font-bold">Category Management</h1>
                <button
                  type="button"
                  onClick={() => {
                    setCatForm({
                      id: "",
                      name: "",
                      description: "",
                      image:
                        "https://images.unsplash.com/photo-1705113998946-1eefc7961c24?auto=format&fit=crop&w=900&q=85",
                      active: true,
                    });
                    setCatModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" /> Add Category
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.categoryName === cat.name).length;
                  return (
                    <div
                      key={cat.id}
                      className="rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-sm"
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-32 w-full rounded-xl object-cover"
                      />
                      <div className="mt-3 flex items-center justify-between">
                        <h3 className="font-heading text-sm font-bold text-[#1B5E20]">
                          {cat.name}
                        </h3>
                        <span className="text-xs font-semibold text-[#795548]">{count} tools</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">{cat.description}</p>
                      <div className="mt-4 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateCategories(
                              categories.map((c) =>
                                c.id === cat.id ? { ...c, active: !c.active } : c,
                              ),
                            );
                          }}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            cat.active
                              ? "bg-emerald-50 text-[#1B5E20]"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cat.active ? "Active" : "Inactive"}
                        </button>
                        <div className="space-x-2 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setCatForm({
                                id: cat.id,
                                name: cat.name,
                                description: cat.description,
                                image: cat.image,
                                active: cat.active,
                              });
                              setCatModalOpen(true);
                            }}
                            className="font-semibold text-[#1B5E20] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCategories(categories.filter((c) => c.id !== cat.id));
                              notify(`Deleted category "${cat.name}"`);
                            }}
                            className="font-semibold text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 19. ORDER MANAGEMENT */}
          {section === "orders" && (
            <div className="animate-fade-up space-y-4">
              <h1 className="font-heading text-2xl font-bold">Order Management</h1>
              <div className="overflow-x-auto rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-sm">
                <table className="w-full min-w-[820px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e2d5] text-slate-500">
                      <th className="py-2.5">Order ID</th>
                      <th className="py-2.5">Customer</th>
                      <th className="py-2.5">Items</th>
                      <th className="py-2.5">Amount (₹)</th>
                      <th className="py-2.5">Payment</th>
                      <th className="py-2.5">Tracking #</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-b border-[#f0ede3]">
                        <td className="py-3 font-bold text-[#1B5E20]">{order.id}</td>
                        <td className="py-3">
                          <div className="font-medium">{order.customerName}</div>
                          <div className="text-[11px] text-slate-500">
                            {order.district}, {order.state}
                          </div>
                        </td>
                        <td className="py-3">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} items
                        </td>
                        <td className="py-3 font-bold">{formatINR(order.totalAmount)}</td>
                        <td className="py-3">
                          {order.paymentMethod} ({order.paymentStatus})
                        </td>
                        <td className="py-3">
                          <input
                            value={order.trackingNumber}
                            onChange={(e) =>
                              onUpdateOrders(
                                orders.map((o) =>
                                  o.id === order.id ? { ...o, trackingNumber: e.target.value } : o,
                                ),
                              )
                            }
                            className="w-32 rounded border border-[#d8d5c5] px-2 py-1 text-[11px]"
                          />
                        </td>
                        <td className="py-3">
                          <select
                            value={order.status}
                            onChange={(e) => {
                              const status = e.target.value as OrderStatus;
                              onUpdateOrders(
                                orders.map((o) =>
                                  o.id === order.id
                                    ? {
                                        ...o,
                                        status,
                                        paymentStatus:
                                          status === "Cancelled" && o.paymentStatus === "Paid"
                                            ? "Refunded"
                                            : o.paymentStatus,
                                      }
                                    : o,
                                ),
                              );
                              notify(`Order ${order.id} updated to ${status}`);
                            }}
                            className="rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-2 py-1 text-xs font-semibold"
                          >
                            {ORDER_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-lg border border-[#d8d5c5] px-2.5 py-1 hover:border-[#1B5E20]"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 20. INVENTORY MANAGEMENT */}
          {section === "inventory" && (
            <div className="animate-fade-up space-y-5">
              <h1 className="font-heading text-2xl font-bold">Inventory Management</h1>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Available Stock Units</div>
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">
                    {stats.totalUnits}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Inventory Valuation</div>
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">
                    {formatINR(stats.inventoryValuation)}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Low Stock Products</div>
                  <div className="font-heading text-2xl font-bold text-amber-700">
                    {stats.lowStockProducts.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Out-of-Stock Products</div>
                  <div className="font-heading text-2xl font-bold text-red-600">
                    {stats.outOfStockProducts.length}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#e5e2d5] bg-white p-4">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e2d5] text-slate-500">
                      <th className="py-2.5">Tool Name</th>
                      <th className="py-2.5">Stock</th>
                      <th className="py-2.5">Min Level</th>
                      <th className="py-2.5">Valuation (₹)</th>
                      <th className="py-2.5 text-right">Quick Stock Adjust</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-b border-[#f0ede3]">
                        <td className="py-3 font-medium">{p.name}</td>
                        <td className="py-3 font-bold">{p.stock}</td>
                        <td className="py-3">
                          <input
                            type="number"
                            min={1}
                            value={p.minStock}
                            onChange={(e) =>
                              onUpdateProducts(
                                products.map((x) =>
                                  x.id === p.id ? { ...x, minStock: Number(e.target.value) } : x,
                                ),
                              )
                            }
                            className="w-16 rounded border px-2 py-1"
                          />
                        </td>
                        <td className="py-3 font-semibold text-[#1B5E20]">
                          {formatINR(p.price * p.stock)}
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateProducts(
                                products.map((x) =>
                                  x.id === p.id ? { ...x, stock: Math.max(0, x.stock - 5) } : x,
                                ),
                              );
                              onAddStockMovement({
                                id: `STK-${Date.now()}`,
                                productId: p.id,
                                productName: p.name,
                                change: -5,
                                reason: "Manual Stock Reduction",
                                date: "2026-02-27",
                              });
                            }}
                            className="rounded-lg border px-2.5 py-1 hover:bg-red-50"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateProducts(
                                products.map((x) =>
                                  x.id === p.id ? { ...x, stock: x.stock + 10 } : x,
                                ),
                              );
                              onAddStockMovement({
                                id: `STK-${Date.now()}`,
                                productId: p.id,
                                productName: p.name,
                                change: 10,
                                reason: "Warehouse Restock",
                                date: "2026-02-27",
                              });
                            }}
                            className="rounded-lg bg-[#1B5E20] px-2.5 py-1 text-white"
                          >
                            +10 Restock
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                <h2 className="font-heading text-sm font-bold">Stock Movement History</h2>
                <div className="mt-3 space-y-2 text-xs">
                  {stockMovements.slice(0, 6).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg bg-[#F8F7F0] px-3 py-2"
                    >
                      <span>
                        <strong>{m.productName}</strong> — {m.reason} ({m.date})
                      </span>
                      <span
                        className={`font-bold ${m.change >= 0 ? "text-[#1B5E20]" : "text-red-600"}`}
                      >
                        {m.change >= 0 ? `+${m.change}` : m.change}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 21. PAYMENT MANAGEMENT */}
          {section === "payments" && (
            <div className="animate-fade-up space-y-4">
              <h1 className="font-heading text-2xl font-bold">Payment Management</h1>
              <div className="overflow-x-auto rounded-2xl border border-[#e5e2d5] bg-white p-4">
                <table className="w-full min-w-[740px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e2d5] text-slate-500">
                      <th className="py-2.5">Payment ID</th>
                      <th className="py-2.5">Order ID</th>
                      <th className="py-2.5">Customer</th>
                      <th className="py-2.5">Method</th>
                      <th className="py-2.5">Reference</th>
                      <th className="py-2.5">Amount (₹)</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((pay) => (
                      <tr key={pay.id} className="border-b border-[#f0ede3]">
                        <td className="py-3 font-semibold text-[#1B5E20]">{pay.id}</td>
                        <td className="py-3">{pay.orderId}</td>
                        <td className="py-3">{pay.customerName}</td>
                        <td className="py-3">{pay.method}</td>
                        <td className="py-3 font-mono text-[11px]">{pay.reference}</td>
                        <td className="py-3 font-bold">{formatINR(pay.amount)}</td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                              pay.status === "Paid"
                                ? "bg-emerald-50 text-[#1B5E20]"
                                : pay.status === "Refunded"
                                  ? "bg-red-50 text-red-600"
                                  : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {pay.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {pay.status === "Paid" && (
                            <button
                              type="button"
                              onClick={() => {
                                onUpdatePayments(
                                  payments.map((x) =>
                                    x.id === pay.id ? { ...x, status: "Refunded" } : x,
                                  ),
                                );
                                notify(`Marked ${pay.id} as Refunded`);
                              }}
                              className="rounded-lg border border-red-200 px-2.5 py-1 text-red-600"
                            >
                              Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 22. COUPON MANAGEMENT */}
          {section === "coupons" && (
            <div className="animate-fade-up space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl font-bold">Coupon Management</h1>
                <button
                  type="button"
                  onClick={() => {
                    setCouponForm({
                      id: "",
                      code: "",
                      type: "percentage",
                      value: 10,
                      minOrderAmount: 999,
                      maxDiscount: 500,
                      expiryDate: "2026-12-31",
                      usageLimit: 200,
                      usedCount: 0,
                      active: true,
                    });
                    setCouponModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" /> Create Coupon
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {coupons.map((cp) => (
                  <div
                    key={cp.id}
                    className="rounded-2xl border border-[#e5e2d5] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-[#1B5E20]/10 px-3 py-1 font-heading text-sm font-bold text-[#1B5E20]">
                        {cp.code}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCoupons(
                            coupons.map((x) => (x.id === cp.id ? { ...x, active: !x.active } : x)),
                          )
                        }
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          cp.active ? "bg-emerald-50 text-[#1B5E20]" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {cp.active ? "Active" : "Inactive"}
                      </button>
                    </div>
                    <div className="mt-3 text-xs space-y-1 text-slate-600">
                      <div>
                        Discount:{" "}
                        <strong className="text-[#263238]">
                          {cp.type === "percentage" ? `${cp.value}%` : formatINR(cp.value)}
                        </strong>
                      </div>
                      <div>Min Order: {formatINR(cp.minOrderAmount)}</div>
                      <div>Max Discount: {formatINR(cp.maxDiscount)}</div>
                      <div>
                        Usage: {cp.usedCount} / {cp.usageLimit} · Expires {cp.expiryDate}
                      </div>
                    </div>
                    <div className="mt-4 flex gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setCouponForm(cp);
                          setCouponModalOpen(true);
                        }}
                        className="font-semibold text-[#1B5E20] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateCoupons(coupons.filter((x) => x.id !== cp.id));
                          notify(`Deleted coupon ${cp.code}`);
                        }}
                        className="font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 23. ANALYTICS & REPORTS */}
          {section === "analytics" && (
            <div className="animate-fade-up space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-heading text-2xl font-bold">Analytics & Reports</h1>
                  <p className="text-xs text-slate-600">
                    Financial & inventory summaries in Indian Rupees (₹).
                  </p>
                </div>
                <div className="no-print flex flex-wrap gap-2">
                  <select
                    value={analyticsPeriod}
                    onChange={(e) =>
                      setAnalyticsPeriod(e.target.value as "monthly" | "yearly" | "custom")
                    }
                    className="rounded-xl border border-[#d8d5c5] bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="monthly">Monthly View</option>
                    <option value="yearly">Yearly View (FY 2025-26)</option>
                    <option value="custom">Custom Date Range</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B5E20] bg-white px-4 py-2 text-xs font-semibold text-[#1B5E20]"
                  >
                    <Printer className="h-4 w-4" /> Export PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadCSVReport(
                        `UzhavanKart-Sales-Report-${analyticsPeriod}.csv`,
                        ["Order ID", "Customer", "Date", "Payment Method", "Status", "Total (INR)"],
                        orders.map((o) => [
                          o.id,
                          o.customerName,
                          o.orderDate,
                          o.paymentMethod,
                          o.status,
                          o.totalAmount,
                        ]),
                      );
                      notify("Exported Excel-compatible CSV report");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <FileSpreadsheet className="h-4 w-4" /> Export Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Total Sales ({analyticsPeriod})</div>
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">
                    {formatINR(
                      analyticsPeriod === "yearly" ? 1810000 : 412000 + stats.totalRevenue,
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Completed Orders</div>
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">
                    {orders.filter((o) => o.status !== "Cancelled").length + 142}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Cancelled Orders</div>
                  <div className="font-heading text-2xl font-bold text-red-600">
                    {orders.filter((o) => o.status === "Cancelled").length + 4}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e2d5] bg-white p-4">
                  <div className="text-xs text-slate-500">Inventory Valuation</div>
                  <div className="font-heading text-2xl font-bold text-[#795548]">
                    {formatINR(stats.inventoryValuation)}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5e2d5] bg-white p-5">
                <h2 className="font-heading text-sm font-bold">Category Performance</h2>
                <div className="mt-4 space-y-3 text-xs">
                  {categories.slice(0, 5).map((c, idx) => {
                    const share = [34, 26, 18, 12, 10][idx] || 10;
                    return (
                      <div key={c.id}>
                        <div className="flex justify-between font-medium">
                          <span>{c.name}</span>
                          <span>{share}% of revenue</span>
                        </div>
                        <div className="mt-1 h-2.5 w-full rounded-full bg-[#F8F7F0]">
                          <div
                            className="h-2.5 rounded-full bg-[#1B5E20]"
                            style={{ width: `${share}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 24. ADMIN SETTINGS */}
          {section === "settings" && (
            <div className="animate-fade-up max-w-4xl space-y-6">
              <h1 className="font-heading text-2xl font-bold">Admin & Store Settings</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newAdminPassword.trim()) {
                    if (newAdminPassword.trim().length < 6) {
                      notify("New admin password must be at least 6 characters");
                      return;
                    }
                    onUpdateAdminPassword(newAdminPassword.trim());
                    setNewAdminPassword("");
                  }
                  notify("UzhavanKart settings saved");
                }}
                className="space-y-6 rounded-2xl border border-[#e5e2d5] bg-white p-6 shadow-sm"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold">Admin Name</label>
                    <input
                      value={settings.adminName}
                      onChange={(e) => onUpdateSettings({ ...settings, adminName: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Admin Login Email</label>
                    <input
                      type="email"
                      required
                      value={settings.adminEmail}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, adminEmail: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Company Name</label>
                    <input
                      value={settings.companyName}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, companyName: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Support Phone</label>
                    <input
                      value={settings.phone}
                      onChange={(e) => onUpdateSettings({ ...settings, phone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Currency (Locked)</label>
                    <input
                      disabled
                      value="Indian Rupee (INR - ₹)"
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-slate-100 px-3 py-2 text-sm text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Free Shipping Threshold (₹)</label>
                    <input
                      type="number"
                      value={settings.freeShippingThreshold}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          freeShippingThreshold: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Standard Shipping Charge (₹)</label>
                    <input
                      type="number"
                      value={settings.standardShippingCharge}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          standardShippingCharge: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold">Business Address</label>
                    <input
                      value={settings.address}
                      onChange={(e) => onUpdateSettings({ ...settings, address: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold">Change Admin Password</label>
                    <input
                      type="password"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      placeholder="Enter new password (optional)"
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 text-xs">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.lowStockAlerts}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, lowStockAlerts: e.target.checked })
                      }
                      className="accent-[#1B5E20]"
                    />
                    Enable Low Stock Alerts
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.orderEmailNotifications}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          orderEmailNotifications: e.target.checked,
                        })
                      }
                      className="accent-[#1B5E20]"
                    />
                    Order Email Notifications
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1B5E20] px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Save Settings
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateCustomers(
                customers.map((c) => (c.id === editingCustomer.id ? editingCustomer : c)),
              );
              notify(`Updated customer ${editingCustomer.name}`);
              setEditingCustomer(null);
            }}
            className="animate-pop w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="font-heading text-lg font-bold">Edit Customer</h3>
            <input
              value={editingCustomer.name}
              onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm"
            />
            <input
              value={editingCustomer.email}
              onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm"
            />
            <input
              value={editingCustomer.mobile}
              onChange={(e) => setEditingCustomer({ ...editingCustomer, mobile: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm"
            />
            <select
              value={editingCustomer.status}
              onChange={(e) =>
                setEditingCustomer({
                  ...editingCustomer,
                  status: e.target.value as "Active" | "Inactive",
                })
              }
              className="w-full rounded-xl border px-3 py-2 text-sm"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="rounded-xl border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-semibold text-white"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={saveProduct}
            className="animate-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-heading text-lg font-bold text-[#1B5E20]">
                {editingProduct ? "Edit Product" : "Add New Farming Tool"}
              </h3>
              <button type="button" onClick={() => setProductModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold">Product Name</label>
                <input
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Category</label>
                <select
                  value={productForm.categoryName}
                  onChange={(e) => setProductForm({ ...productForm, categoryName: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold">Brand</label>
                <input
                  required
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Model Number</label>
                <input
                  required
                  value={productForm.modelNumber}
                  onChange={(e) => setProductForm({ ...productForm, modelNumber: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Stock Quantity</label>
                <input
                  type="number"
                  required
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Original Price (₹)</label>
                <input
                  type="number"
                  required
                  value={productForm.originalPrice}
                  onChange={(e) =>
                    setProductForm({ ...productForm, originalPrice: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Selling Price (₹)</label>
                <input
                  type="number"
                  required
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">GST Rate (%)</label>
                <input
                  type="number"
                  value={productForm.gstRate}
                  onChange={(e) => setProductForm({ ...productForm, gstRate: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Material</label>
                <input
                  value={productForm.material}
                  onChange={(e) => setProductForm({ ...productForm, material: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Dimensions</label>
                <input
                  value={productForm.dimensions}
                  onChange={(e) => setProductForm({ ...productForm, dimensions: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Warranty</label>
                <input
                  value={productForm.warranty}
                  onChange={(e) => setProductForm({ ...productForm, warranty: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold">Product Description</label>
                <textarea
                  rows={2}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#263238]">Product Images</label>
                <input
                  ref={productFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) {
                      void handleProductImageFiles(e.target.files);
                    }
                    e.target.value = "";
                  }}
                  className="hidden"
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => productFileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      productFileInputRef.current?.click();
                    }
                  }}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDraggingImage(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!isDraggingImage) setIsDraggingImage(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                    setIsDraggingImage(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDraggingImage(false);
                    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                      void handleProductImageFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-all ${
                    isDraggingImage
                      ? "border-[#1B5E20] bg-[#1B5E20]/10 ring-2 ring-[#8BC34A]/50"
                      : "border-[#c9c5b5] bg-[#F8F7F0] hover:border-[#1B5E20] hover:bg-[#1B5E20]/[0.04]"
                  }`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1B5E20]/10 text-[#1B5E20]">
                    {isDraggingImage ? (
                      <ImagePlus className="h-5 w-5" />
                    ) : (
                      <Upload className="h-5 w-5" />
                    )}
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-[#263238]">
                    {isDraggingImage
                      ? "Drop images here to upload"
                      : "Drag & drop product images here, or click to browse"}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Upload from file manager · PNG, JPG, WEBP supported (multiple images allowed)
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      productFileInputRef.current?.click();
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E20] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#134417]"
                  >
                    <ImagePlus className="h-3.5 w-3.5" /> Choose from File Manager
                  </button>
                </div>

                {imageUploadError && (
                  <p className="mt-1.5 text-[11px] font-medium text-red-600">{imageUploadError}</p>
                )}

                {productForm.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {productForm.images.map((imgSrc, idx) => (
                      <div
                        key={`uploaded-img-${idx}`}
                        className="group relative overflow-hidden rounded-xl border border-[#d8d5c5] bg-[#F8F7F0]"
                      >
                        <img
                          src={imgSrc}
                          alt={`Product preview ${idx + 1}`}
                          className="h-20 w-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute bottom-1.5 left-1.5 rounded bg-[#1B5E20] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPrimaryProductImage(idx)}
                            className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            Set Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeProductImage(idx)}
                          aria-label={`Remove image ${idx + 1}`}
                          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold">Specifications (Label: Value per line)</label>
                <textarea
                  rows={2}
                  value={productForm.specsText}
                  onChange={(e) => setProductForm({ ...productForm, specsText: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-xl border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1B5E20] px-5 py-2 text-xs font-semibold text-white"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (catForm.id) {
                onUpdateCategories(
                  categories.map((c) =>
                    c.id === catForm.id
                      ? {
                          ...c,
                          name: catForm.name,
                          description: catForm.description,
                          image: catForm.image,
                          active: catForm.active,
                        }
                      : c,
                  ),
                );
                notify(`Updated category "${catForm.name}"`);
              } else {
                onUpdateCategories([
                  ...categories,
                  {
                    id: `cat-${Date.now()}`,
                    name: catForm.name,
                    description: catForm.description,
                    image: catForm.image,
                    subItems: [],
                    active: catForm.active,
                  },
                ]);
                notify(`Created category "${catForm.name}"`);
              }
              setCatModalOpen(false);
            }}
            className="animate-pop w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-xl text-xs"
          >
            <h3 className="font-heading text-lg font-bold">
              {catForm.id ? "Edit Category" : "Add Category"}
            </h3>
            <input
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full rounded-lg border px-3 py-2"
            />
            <textarea
              required
              rows={3}
              placeholder="Description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full rounded-lg border px-3 py-2"
            />
            <input
              required
              placeholder="Image URL"
              value={catForm.image}
              onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
              className="w-full rounded-lg border px-3 py-2"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="rounded-xl border px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1B5E20] px-4 py-2 font-semibold text-white"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Coupon Modal */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const code = couponForm.code.trim().toUpperCase();
              if (couponForm.id) {
                onUpdateCoupons(
                  coupons.map((c) => (c.id === couponForm.id ? { ...couponForm, code } : c)),
                );
                notify(`Updated coupon ${code}`);
              } else {
                onUpdateCoupons([...coupons, { ...couponForm, id: `CPN-${Date.now()}`, code }]);
                notify(`Created coupon ${code}`);
              }
              setCouponModalOpen(false);
            }}
            className="animate-pop w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-xl text-xs"
          >
            <h3 className="font-heading text-lg font-bold">
              {couponForm.id ? "Edit Coupon" : "Create Coupon"}
            </h3>
            <input
              required
              placeholder="Coupon Code (e.g. HARVEST15)"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 uppercase"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponForm.type}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, type: e.target.value as "percentage" | "fixed" })
                }
                className="rounded-lg border px-3 py-2"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
              <input
                type="number"
                required
                value={couponForm.value}
                onChange={(e) => setCouponForm({ ...couponForm, value: Number(e.target.value) })}
                className="rounded-lg border px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={couponForm.minOrderAmount}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })
                }
                placeholder="Min Order ₹"
                className="rounded-lg border px-3 py-2"
              />
              <input
                type="number"
                value={couponForm.maxDiscount}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, maxDiscount: Number(e.target.value) })
                }
                placeholder="Max Discount ₹"
                className="rounded-lg border px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="rounded-xl border px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1B5E20] px-4 py-2 font-semibold text-white"
              >
                Save Coupon
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="animate-pop w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-heading text-lg font-bold text-[#1B5E20]">
                Order {selectedOrder.id}
              </h3>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <div>
                <strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.mobile})
              </div>
              <div>
                <strong>Address:</strong> {selectedOrder.address}, {selectedOrder.district},{" "}
                {selectedOrder.state} - {selectedOrder.pinCode}
              </div>
              <div className="border-t pt-2">
                {selectedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between py-1">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t pt-2 text-sm font-bold text-[#1B5E20]">
                <span>Total (INR)</span>
                <span>{formatINR(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
