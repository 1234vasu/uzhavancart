import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Heart,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Minus,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  User,
  X,
  Tag,
  SlidersHorizontal,
} from "lucide-react";
import { HERO_TOOLS_IMAGE, INDIAN_STATES, formatINR } from "../data/agrovoroData";
import { downloadInvoice } from "../utils/invoice";
import type {
  AdminSettings,
  CartItem,
  Category,
  Coupon,
  Customer,
  CustomerPage,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from "../types";
import { Logo } from "./Logo";

interface CustomerStorefrontProps {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  coupons: Coupon[];
  orders: Order[];
  settings: AdminSettings;
  currentCustomer: Customer | null;
  isAdminLoggedIn: boolean;
  adminPassword: string;
  onLoginCustomer: (customer: Customer) => void;
  onLoginAdmin: () => void;
  onLogoutCustomer: () => void;
  onLogoutAdmin: () => void;
  onPlaceOrder: (order: Omit<Order, "id" | "orderDate" | "trackingNumber">) => Order;
  onCancelOrder: (orderId: string) => void;
  onSwitchToAdmin: () => void;
}

const ORDER_STEPS: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export function CustomerStorefront({
  products,
  categories,
  customers,
  coupons,
  orders,
  settings,
  currentCustomer,
  isAdminLoggedIn,
  adminPassword,
  onLoginCustomer,
  onLoginAdmin,
  onLogoutCustomer,
  onLogoutAdmin,
  onPlaceOrder,
  onCancelOrder,
  onSwitchToAdmin,
}: CustomerStorefrontProps) {
  const [page, setPage] = useState<CustomerPage>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Catalog & Product state
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || "");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [detailQty, setDetailQty] = useState(1);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc" | "newest">(
    "popular",
  );

  // Cart & Wishlist state
  const [cart, setCart] = useState<CartItem[]>([
    { productId: "prd-101", quantity: 1 },
    { productId: "prd-104", quantity: 1 },
  ]);
  const [wishlist, setWishlist] = useState<string[]>(["prd-102"]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Auth state
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Checkout state
  const [checkoutForm, setCheckoutForm] = useState({
    fullName: currentCustomer?.name || "Rameshwar Patil",
    mobile: currentCustomer?.mobile || "+91 98230 45120",
    email: currentCustomer?.email || "rameshwar.patil@example.in",
    address: "Plot 14, Dindori Road, Near Krishi Mandi",
    state: "Maharashtra",
    district: "Nashik",
    pinCode: "422004",
    paymentMethod: "UPI" as PaymentMethod,
    upiId: "rameshwar@okaxis",
  });
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [selectedOrderModal, setSelectedOrderModal] = useState<Order | null>(null);

  // Newsletter & Contact state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [whatsappOpen, setWhatsappOpen] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2800);
  };

  const visibleProducts = useMemo(() => products.filter((p) => p.visible), [products]);
  const activeCategories = useMemo(() => categories.filter((c) => c.active), [categories]);
  const brands = useMemo(
    () => Array.from(new Set(visibleProducts.map((p) => p.brand))),
    [visibleProducts],
  );

  const filteredProducts = useMemo(() => {
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    return visibleProducts
      .filter((p) => {
        if (selectedCategory !== "All" && p.categoryName !== selectedCategory) return false;
        if (selectedBrand !== "All" && p.brand !== selectedBrand) return false;
        if (p.price < min || p.price > max) return false;
        if (inStockOnly && p.stock <= 0) return false;
        if (p.rating < minRating) return false;
        if (
          searchQuery.trim() &&
          !`${p.name} ${p.brand} ${p.categoryName} ${p.modelNumber}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "newest") return Number(!!b.isNewArrival) - Number(!!a.isNewArrival);
        return b.reviewCount - a.reviewCount;
      });
  }, [
    visibleProducts,
    selectedCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    searchQuery,
    sortBy,
  ]);

  const selectedProduct =
    visibleProducts.find((p) => p.id === selectedProductId) || visibleProducts[0];

  const navigate = (next: CustomerPage) => {
    setPage(next);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setGalleryIndex(0);
    setDetailQty(1);
    navigate("product");
  };

  const addToCart = (product: Product, qty = 1) => {
    if (product.stock <= 0) {
      showToast("This tool is currently out of stock.");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) }
            : item,
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, qty) }];
    });
    showToast(`Added "${product.name}" to cart`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast("Item removed from cart");
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      showToast(exists ? "Removed from wishlist" : `Saved "${product.name}" to wishlist`);
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const shareProductOnWhatsApp = (product: Product) => {
    const discountPct =
      product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;
    const shareLines = [
      `*${product.name}*`,
      `Brand: ${product.brand} | Model: ${product.modelNumber}`,
      `Category: ${product.categoryName}`,
      `Price: ${formatINR(product.price)}${
        discountPct > 0 ? ` (MRP: ${formatINR(product.originalPrice)} · ${discountPct}% OFF)` : ""
      }`,
      `Material: ${product.material}`,
      `Warranty: ${product.warranty}`,
      `Availability: ${product.stock > 0 ? `In Stock (${product.stock} units)` : "Out of Stock"}`,
      "",
      product.description,
      "",
      `Order on UzhavanKart: ${window.location.href}`,
    ];
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareLines.join("\n"))}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    showToast(`Sharing "${product.name}" via WhatsApp`);
  };

  const cartDetails = useMemo(() => {
    const items = cart
      .map((ci) => {
        const product = products.find((p) => p.id === ci.productId);
        return product ? { product, quantity: ci.quantity } : null;
      })
      .filter(Boolean) as { product: Product; quantity: number }[];

    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const mrpTotal = items.reduce((sum, i) => sum + i.product.originalPrice * i.quantity, 0);
    const productSavings = Math.max(0, mrpTotal - subtotal);

    let couponDiscount = 0;
    if (appliedCoupon && subtotal >= appliedCoupon.minOrderAmount) {
      couponDiscount =
        appliedCoupon.type === "percentage"
          ? Math.min(appliedCoupon.maxDiscount, Math.round((subtotal * appliedCoupon.value) / 100))
          : appliedCoupon.value;
    }

    const taxableAmount = Math.max(0, subtotal - couponDiscount);
    const gstAmount = items.reduce((sum, i) => {
      const share = subtotal > 0 ? (i.product.price * i.quantity) / subtotal : 0;
      const itemTaxable = taxableAmount * share;
      return sum + Math.round((itemTaxable * i.product.gstRate) / 100);
    }, 0);

    const shippingCharge =
      items.length === 0 || subtotal >= settings.freeShippingThreshold
        ? 0
        : settings.standardShippingCharge;

    const grandTotal = taxableAmount + gstAmount + shippingCharge;
    return {
      items,
      subtotal,
      productSavings,
      couponDiscount,
      gstAmount,
      shippingCharge,
      grandTotal,
      count: items.reduce((s, i) => s + i.quantity, 0),
    };
  }, [cart, products, appliedCoupon, settings]);

  const applyCouponCode = () => {
    const code = couponInput.trim().toUpperCase();
    const found = coupons.find((c) => c.code === code && c.active);
    if (!found) {
      showToast("Invalid or expired coupon code. Try KISAN10 or MONSOON200.");
      return;
    }
    if (cartDetails.subtotal < found.minOrderAmount) {
      showToast(`Minimum order of ${formatINR(found.minOrderAmount)} required for ${found.code}.`);
      return;
    }
    setAppliedCoupon(found);
    showToast(`Coupon ${found.code} applied!`);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    const trimmedEmail = authForm.email.trim();
    const normalizedEmail = trimmedEmail.toLowerCase();
    const isAdminEmail =
      normalizedEmail === settings.adminEmail.trim().toLowerCase() ||
      normalizedEmail === "admin@uzhavankart.in";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (authMode === "forgot") {
      setAuthSuccess(`Password reset link preview sent to ${trimmedEmail}.`);
      return;
    }
    if (authForm.password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }

    if (authMode === "login" && isAdminEmail) {
      if (authForm.password !== adminPassword) {
        setAuthError("Incorrect admin password. Please check your password and try again.");
        return;
      }
      setAuthForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));
      onLoginAdmin();
      return;
    }

    if (authMode === "register") {
      if (isAdminEmail) {
        setAuthError(
          "This email belongs to the store administrator. Switch to Login to access the dashboard.",
        );
        return;
      }
      if (!authForm.name.trim()) {
        setAuthError("Please enter your full name.");
        return;
      }
      if (!/^[+\d\s-]{10,15}$/.test(authForm.mobile.trim())) {
        setAuthError("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
      if (authForm.password !== authForm.confirmPassword) {
        setAuthError("Passwords do not match.");
        return;
      }
    }

    const existingCustomer = customers.find((c) => c.email.toLowerCase() === normalizedEmail);
    const derivedName = trimmedEmail
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    const customer: Customer =
      authMode === "login" && existingCustomer
        ? existingCustomer
        : {
            id: existingCustomer?.id || `CUS-${1000 + customers.length + 1}`,
            name: authMode === "register" ? authForm.name.trim() : derivedName || "Rameshwar Patil",
            email: trimmedEmail,
            mobile: authForm.mobile.trim() || "+91 98230 45120",
            registeredAt: new Date().toISOString().slice(0, 10),
            status: "Active",
            state: "Maharashtra",
            district: "Nashik",
          };

    onLoginCustomer(customer);
    setCheckoutForm((prev) => ({
      ...prev,
      fullName: customer.name,
      mobile: customer.mobile,
      email: customer.email,
      state: customer.state || prev.state,
      district: customer.district || prev.district,
    }));
    setAuthForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));
    showToast(`Welcome, ${customer.name}`);
    navigate("home");
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.items.length === 0) return;
    const newOrder = onPlaceOrder({
      customerId: currentCustomer?.id || "CUS-1001",
      customerName: checkoutForm.fullName,
      mobile: checkoutForm.mobile,
      email: checkoutForm.email,
      address: checkoutForm.address,
      state: checkoutForm.state,
      district: checkoutForm.district,
      pinCode: checkoutForm.pinCode,
      items: cartDetails.items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        image: i.product.images[0],
        quantity: i.quantity,
        unitPrice: i.product.price,
        gstRate: i.product.gstRate,
      })),
      subtotal: cartDetails.subtotal,
      discount: cartDetails.couponDiscount,
      couponCode: appliedCoupon?.code,
      shippingCharge: cartDetails.shippingCharge,
      gstAmount: cartDetails.gstAmount,
      totalAmount: cartDetails.grandTotal,
      paymentMethod: checkoutForm.paymentMethod,
      paymentStatus: checkoutForm.paymentMethod === "Cash on Delivery" ? "Pending" : "Paid",
      status: "Confirmed",
    });
    setPlacedOrder(newOrder);
    setCart([]);
    setAppliedCoupon(null);
    showToast(`Order ${newOrder.id} confirmed!`);
  };

  const renderProductCard = (product: Product) => {
    const discountPct = Math.round(
      ((product.originalPrice - product.price) / product.originalPrice) * 100,
    );
    const wishlisted = wishlist.includes(product.id);
    return (
      <article
        key={product.id}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F7F0]">
          <button
            type="button"
            onClick={() => openProduct(product)}
            className="h-full w-full text-left"
          >
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {discountPct > 0 && (
              <span className="rounded-full bg-[#1B5E20] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                {discountPct}% OFF
              </span>
            )}
            {product.isNewArrival && (
              <span className="rounded-full bg-[#8BC34A] px-2.5 py-1 text-[11px] font-semibold text-[#1B5E20]">
                New
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={`Toggle wishlist for ${product.name}`}
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-all ${
              wishlisted
                ? "bg-[#795548] text-white scale-105"
                : "bg-white/90 text-[#263238] hover:bg-white"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-[#795548]">{product.brand}</span>
            <span className="flex items-center gap-1 font-medium text-[#263238]">
              <Star className="h-3.5 w-3.5 fill-[#8BC34A] text-[#8BC34A]" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => openProduct(product)}
            className="font-heading mb-2 line-clamp-2 text-left text-sm font-semibold text-[#263238] transition-colors hover:text-[#1B5E20]"
          >
            {product.name}
          </button>

          <div className="mt-auto pt-2">
            <div className="mb-3 flex items-baseline gap-2">
              <span className="font-heading text-lg font-bold text-[#1B5E20]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <del className="text-xs text-slate-400">{formatINR(product.originalPrice)}</del>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[11px] font-medium ${
                  product.stock > product.minStock
                    ? "text-[#1B5E20]"
                    : product.stock > 0
                      ? "text-amber-700"
                      : "text-red-600"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E20] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#134417] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#263238]">
      {/* Toast Notification */}
      {toast && (
        <div className="animate-pop fixed right-4 top-20 z-50 flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#8BC34A]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Utility Bar */}
      <div className="bg-[#1B5E20] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs">
          <div className="flex items-center gap-3">
            <span>
              Free Delivery across India on orders above {formatINR(settings.freeShippingThreshold)}
            </span>
            <span className="hidden sm:inline text-white/40">|</span>
            <span className="hidden sm:inline font-medium text-[#8BC34A]">
              Use Code: KISAN10 for 10% OFF
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("orders")}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#8BC34A] bg-[#8BC34A] px-4 py-2 font-bold text-[#134417] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              Track Order
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-[#e5e2d5] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-[#263238] hover:bg-[#F8F7F0] lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Logo onClick={() => navigate("home")} />
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {(
              [
                ["home", "Home"],
                ["shop", "Shop"],
                ["categories", "Categories"],
                ["about", "About Us"],
                ["contact", "Contact"],
              ] as [CustomerPage, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`relative py-1 transition-colors ${
                  page === id
                    ? "font-semibold text-[#1B5E20]"
                    : "text-[#263238] hover:text-[#1B5E20]"
                }`}
              >
                {label}
                {page === id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#1B5E20]" />
                )}
              </button>
            ))}
          </nav>

          {/* Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate("shop");
            }}
            className="hidden md:flex flex-1 max-w-xs items-center rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-1.5 focus-within:border-[#1B5E20]"
          >
            <Search className="h-4 w-4 text-[#795548]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sprayers, spades, drip kits..."
              className="ml-2 w-full bg-transparent text-xs outline-none placeholder:text-slate-500"
            />
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {!currentCustomer && !isAdminLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                  setAuthSuccess("");
                  navigate("auth");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B5E20] bg-[#1B5E20]/5 px-3.5 py-2 text-xs font-semibold text-[#1B5E20] hover:bg-[#1B5E20] hover:text-white transition-colors"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </button>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5e2d5] px-3 py-2 text-xs font-semibold text-[#263238] hover:border-[#1B5E20] hover:text-[#1B5E20] transition-colors"
                >
                  {isAdminLoggedIn ? (
                    <ShieldCheck className="h-4 w-4 text-[#1B5E20]" />
                  ) : (
                    <User className="h-4 w-4 text-[#1B5E20]" />
                  )}
                  <span className="hidden sm:inline">
                    {isAdminLoggedIn ? "Admin" : currentCustomer?.name.split(" ")[0] || "Account"}
                  </span>
                </button>
                {accountMenuOpen && (
                  <div className="animate-pop absolute right-0 mt-2 w-52 rounded-xl border border-[#e5e2d5] bg-white p-2 text-xs shadow-xl">
                    <div className="border-b border-[#e5e2d5] px-3 py-2">
                      <div className="font-bold text-[#263238]">
                        {isAdminLoggedIn ? settings.adminName : currentCustomer?.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-500">
                        {isAdminLoggedIn ? settings.adminEmail : currentCustomer?.email}
                      </div>
                    </div>
                    {isAdminLoggedIn ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onSwitchToAdmin();
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-semibold text-[#1B5E20] hover:bg-[#F8F7F0]"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" /> Admin Dashboard
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate("orders")}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-medium text-[#263238] hover:bg-[#F8F7F0]"
                      >
                        <Package className="h-3.5 w-3.5 text-[#1B5E20]" /> My Orders & Tracking
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        if (isAdminLoggedIn) {
                          onLogoutAdmin();
                          showToast("Logged out of Admin account");
                        } else {
                          onLogoutCustomer();
                          showToast("Signed out successfully");
                        }
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate("wishlist")}
              aria-label="Wishlist"
              className="relative rounded-xl border border-[#e5e2d5] p-2 text-[#263238] hover:border-[#795548] hover:text-[#795548] transition-colors"
            >
              <Heart className="h-4 w-4" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#795548] text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("cart")}
              aria-label="Shopping Cart"
              className="relative inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-3 py-2 text-xs font-semibold text-white hover:bg-[#134417] transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8BC34A] px-1 text-[11px] font-bold text-[#1B5E20]">
                {cartDetails.count}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#e5e2d5] bg-white px-4 py-4 lg:hidden">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate("shop");
              }}
              className="mb-3 flex items-center rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2"
            >
              <Search className="h-4 w-4 text-[#795548]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search farming tools..."
                className="ml-2 w-full bg-transparent text-sm outline-none"
              />
            </form>
            <div className="grid gap-1">
              {(
                [
                  ["home", "Home"],
                  ["shop", "Shop Tools"],
                  ["categories", "Categories"],
                  ["orders", "My Orders & Tracking"],
                  ["about", "About Us"],
                  ["contact", "Contact & WhatsApp"],
                ] as [CustomerPage, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${
                    page === id ? "bg-[#1B5E20] text-white" : "text-[#263238] hover:bg-[#F8F7F0]"
                  }`}
                >
                  {label}
                </button>
              ))}
              {!currentCustomer && !isAdminLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                    setAuthSuccess("");
                    navigate("auth");
                  }}
                  className={`rounded-lg px-3 py-2 text-left text-sm font-semibold ${
                    page === "auth"
                      ? "bg-[#1B5E20] text-white"
                      : "text-[#1B5E20] hover:bg-[#F8F7F0]"
                  }`}
                >
                  Login
                </button>
              ) : isAdminLoggedIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSwitchToAdmin();
                    }}
                    className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#1B5E20] hover:bg-[#F8F7F0]"
                  >
                    Admin Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogoutAdmin();
                    }}
                    className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogoutCustomer();
                    showToast("Signed out successfully");
                  }}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout ({currentCustomer?.name.split(" ")[0]})
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main>
        {page === "home" && (
          <div className="animate-fade-up">
            {/* Hero Section (No tractors or heavy machinery) */}
            <section className="relative overflow-hidden bg-[#1B5E20] text-white">
              <img
                src={HERO_TOOLS_IMAGE}
                alt="Agricultural hand tools and digging spades on farmland"
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1B5E20]/95 via-[#1B5E20]/85 to-[#795548]/60" />
              <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-12 md:py-24">
                <div className="md:col-span-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#8BC34A] uppercase">
                    <ShieldCheck className="h-4 w-4" /> Trusted by 45,000+ Indian Farmers
                  </span>
                  <h1 className="font-heading mt-5 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                    Smart Tools for <span className="text-[#8BC34A]">Better Farming.</span>
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                    Discover reliable agricultural tools and equipment designed to make your
                    everyday farming easier, smarter, and more productive.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate("shop")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#8BC34A] px-6 py-3.5 text-sm font-bold text-[#1B5E20] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#9ccc65]"
                    >
                      Shop Now <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("categories")}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
                    >
                      Explore Categories
                    </button>
                  </div>
                  <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs sm:max-w-lg">
                    <div>
                      <div className="font-heading text-xl font-bold text-[#8BC34A]">₹199+</div>
                      <div className="text-white/75">Affordable Hand Tools</div>
                    </div>
                    <div>
                      <div className="font-heading text-xl font-bold text-[#8BC34A]">28 States</div>
                      <div className="text-white/75">Pan-India Delivery</div>
                    </div>
                    <div>
                      <div className="font-heading text-xl font-bold text-[#8BC34A]">
                        GST Invoice
                      </div>
                      <div className="text-white/75">For Every Order</div>
                    </div>
                  </div>
                </div>

                <div className="hidden md:block md:col-span-5">
                  <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md shadow-2xl">
                    <img
                      src="https://images.unsplash.com/photo-1705113998946-1eefc7961c24?auto=format&fit=crop&w=900&q=85"
                      alt="Durable spades, forks, and farming hand tools"
                      className="h-72 w-full rounded-xl object-cover"
                    />
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <div>
                        <div className="font-heading font-semibold text-white">
                          Hand Tools, Sprayers & Drip Kits
                        </div>
                        <div className="text-xs text-white/75">
                          Built for daily small & medium farm work
                        </div>
                      </div>
                      <span className="rounded-lg bg-[#8BC34A] px-2.5 py-1 text-xs font-bold text-[#1B5E20]">
                        Up to 35% Off
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 1. Popular Categories */}
            <section className="mx-auto max-w-7xl px-4 py-14">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#795548] uppercase">
                    Browse by Department
                  </span>
                  <h2 className="font-heading mt-1 text-2xl font-bold text-[#263238] sm:text-3xl">
                    Popular Categories
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("categories")}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B5E20] hover:underline"
                >
                  View all 8 categories <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {activeCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="h-40 overflow-hidden bg-[#F8F7F0]">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-heading text-base font-bold text-[#1B5E20]">
                        {cat.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">{cat.description}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.name);
                          navigate("shop");
                        }}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#795548] hover:text-[#1B5E20]"
                      >
                        View Products <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. Best-Selling Products */}
            <section className="mx-auto max-w-7xl px-4 py-10">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#795548] uppercase">
                    Farmer Favourites
                  </span>
                  <h2 className="font-heading mt-1 text-2xl font-bold text-[#263238] sm:text-3xl">
                    Best-Selling Products
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("shop")}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B5E20] hover:underline"
                >
                  Shop all tools <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleProducts
                  .filter((p) => p.isBestSeller)
                  .slice(0, 4)
                  .map(renderProductCard)}
              </div>
            </section>

            {/* 3. New Arrivals */}
            <section className="bg-white py-14 border-y border-[#e5e2d5]">
              <div className="mx-auto max-w-7xl px-4">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold tracking-widest text-[#1B5E20] uppercase">
                      Fresh in Stock
                    </span>
                    <h2 className="font-heading mt-1 text-2xl font-bold text-[#263238] sm:text-3xl">
                      New Arrivals
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("newest");
                      navigate("shop");
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B5E20] hover:underline"
                  >
                    See latest additions <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {visibleProducts
                    .filter((p) => p.isNewArrival)
                    .slice(0, 4)
                    .map(renderProductCard)}
                </div>
              </div>
            </section>

            {/* 4. Special Offers */}
            <section className="mx-auto max-w-7xl px-4 py-14">
              <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#795548] to-[#5d4037] p-6 text-white shadow-md sm:flex sm:items-center sm:justify-between">
                <div>
                  <span className="inline-block rounded-full bg-[#8BC34A] px-3 py-0.5 text-xs font-bold text-[#1B5E20]">
                    SEASONAL DEALS
                  </span>
                  <h2 className="font-heading mt-2 text-2xl font-bold">
                    Special Offers & Monsoon Savings
                  </h2>
                  <p className="mt-1 text-sm text-white/85">
                    Apply coupon <strong>KISAN10</strong> (10% off) or <strong>MONSOON200</strong>{" "}
                    (₹200 off orders above ₹1,499).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("shop")}
                  className="mt-4 sm:mt-0 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#795548] hover:bg-[#F8F7F0]"
                >
                  Claim Offers
                </button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleProducts
                  .filter((p) => p.isSpecialOffer)
                  .slice(0, 4)
                  .map(renderProductCard)}
              </div>
            </section>

            {/* 5. Featured Brands */}
            <section className="mx-auto max-w-7xl px-4 py-10">
              <div className="rounded-2xl border border-[#e5e2d5] bg-white p-8">
                <h2 className="font-heading text-center text-xl font-bold text-[#263238]">
                  Featured Agricultural Brands
                </h2>
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    "UzhavanKart Pro",
                    "KisanCraft",
                    "Neptune Agro",
                    "Jain Drip",
                    "Falcon",
                    "Aspee",
                  ].map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => {
                        setSelectedBrand(brand);
                        navigate("shop");
                      }}
                      className="rounded-xl border border-[#e5e2d5] bg-[#F8F7F0] px-4 py-4 text-center font-heading text-sm font-bold text-[#1B5E20] transition-all hover:border-[#1B5E20] hover:bg-[#1B5E20] hover:text-white"
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 6. Why Choose UzhavanKart? */}
            <section className="mx-auto max-w-7xl px-4 py-12">
              <h2 className="font-heading text-center text-2xl font-bold text-[#263238] sm:text-3xl">
                Why Choose UzhavanKart?
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    icon: ShieldCheck,
                    title: "Genuine Farm-Grade Tools",
                    desc: "Tested for Indian soil and weather conditions with manufacturer warranty.",
                  },
                  {
                    icon: Truck,
                    title: "Pan-India Rural Delivery",
                    desc: "Reliable dispatch to 19,000+ PIN codes with protective packaging.",
                  },
                  {
                    icon: FileText,
                    title: "Transparent INR & GST",
                    desc: "Clear ₹ pricing with downloadable GST tax invoices for every purchase.",
                  },
                  {
                    icon: Award,
                    title: "Spare Parts & Support",
                    desc: "Easy availability of sprayer nozzles, washers, and repair kits.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#e5e2d5] bg-white p-6 shadow-sm"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B5E20]/10 text-[#1B5E20]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading mt-4 text-base font-bold text-[#263238]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 7. Customer Testimonials */}
            <section className="bg-[#1B5E20] py-14 text-white">
              <div className="mx-auto max-w-7xl px-4">
                <h2 className="font-heading text-center text-2xl font-bold sm:text-3xl">
                  Trusted by Farmers Across India
                </h2>
                <div className="mt-8 grid gap-6 md:grid-cols-3">
                  {[
                    {
                      quote:
                        "The Neptune 16L battery sprayer and Falcon pruning shears arrived in Nashik within 3 days. Very durable for grape orchard spraying.",
                      name: "Rameshwar Patil",
                      place: "Nashik, Maharashtra",
                    },
                    {
                      quote:
                        "Jain Drip 1-acre kit cut our vegetable plot watering time in half. Clear GST bill and helpful WhatsApp guidance.",
                      name: "Maheshbhai Patel",
                      place: "Anand, Gujarat",
                    },
                    {
                      quote:
                        "Finally a dedicated tool store without confusing heavy machinery. The stainless seedling transplanter saved us huge labour cost.",
                      name: "Suresh Reddy",
                      place: "Guntur, Andhra Pradesh",
                    },
                  ].map((t) => (
                    <div
                      key={t.name}
                      className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur"
                    >
                      <div className="flex gap-1 text-[#8BC34A]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-white/90">“{t.quote}”</p>
                      <div className="mt-4 font-heading text-sm font-bold">{t.name}</div>
                      <div className="text-xs text-white/70">{t.place}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 8. Newsletter Subscription & 9. Contact Info */}
            <section className="mx-auto max-w-7xl px-4 py-14">
              <div className="grid gap-8 rounded-2xl border border-[#e5e2d5] bg-white p-8 shadow-sm lg:grid-cols-2">
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#795548] uppercase">
                    Seasonal Updates
                  </span>
                  <h2 className="font-heading mt-1 text-2xl font-bold text-[#263238]">
                    Subscribe to UzhavanKart Newsletter
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Get Kharif & Rabi tool offers, irrigation guides, and restock alerts.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newsletterEmail.trim()) return;
                      showToast("Subscribed to UzhavanKart farming updates!");
                      setNewsletterEmail("");
                    }}
                    className="mt-4 flex flex-col gap-2 sm:flex-row"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="flex-1 rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-4 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#134417]"
                    >
                      Subscribe
                    </button>
                  </form>
                </div>
                <div className="grid gap-3 rounded-xl bg-[#F8F7F0] p-6 text-sm">
                  <h3 className="font-heading text-lg font-bold text-[#1B5E20]">
                    Quick Contact & Farmer Helpline
                  </h3>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#795548]" />
                    <span>{settings.phone} (Mon–Sat, 8 AM – 8 PM)</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-[#795548]" />
                    <span>{settings.supportEmail}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#795548]" />
                    <span>{settings.address}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* PRODUCT CATEGORIES PAGE */}
        {page === "categories" && (
          <section className="animate-fade-up mx-auto max-w-7xl px-4 py-12">
            <div className="mb-8">
              <span className="text-xs font-semibold tracking-widest text-[#795548] uppercase">
                Complete Tool Directory
              </span>
              <h1 className="font-heading mt-1 text-3xl font-bold text-[#263238]">
                Agricultural Tool & Equipment Categories
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Select a category to browse affordable, durable farming tools—no heavy machinery.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {activeCategories.map((cat) => {
                const count = visibleProducts.filter((p) => p.categoryName === cat.name).length;
                return (
                  <div
                    key={cat.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm sm:flex-row"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-48 w-full object-cover sm:h-auto sm:w-48"
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between">
                        <h2 className="font-heading text-lg font-bold text-[#1B5E20]">
                          {cat.name}
                        </h2>
                        <span className="rounded-full bg-[#F8F7F0] px-2.5 py-0.5 text-xs font-semibold text-[#795548]">
                          {count} Tools
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">{cat.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {cat.subItems.map((sub) => (
                          <span
                            key={sub}
                            className="rounded-md bg-[#F8F7F0] px-2 py-0.5 text-[11px] font-medium text-[#263238]"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.name);
                          navigate("shop");
                        }}
                        className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#1B5E20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#134417]"
                      >
                        View Products <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PRODUCT CATALOGUE PAGE */}
        {page === "shop" && (
          <section className="animate-fade-up mx-auto max-w-7xl px-4 py-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#263238] sm:text-3xl">
                  Agricultural Tools Catalogue
                </h1>
                <p className="text-sm text-slate-600">
                  Showing {filteredProducts.length} of {visibleProducts.length} farming tools
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#795548]" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "popular" | "price-asc" | "price-desc" | "newest")
                  }
                  className="rounded-xl border border-[#d8d5c5] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#1B5E20]"
                >
                  <option value="popular">Sort by: Popularity</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Sort by: Newest</option>
                </select>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Sidebar Filters */}
              <aside className="lg:col-span-3 space-y-5 rounded-2xl border border-[#e5e2d5] bg-white p-5 h-fit">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading flex items-center gap-1.5 text-sm font-bold text-[#1B5E20]">
                    <Filter className="h-4 w-4" /> Filters
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                      setSelectedBrand("All");
                      setMinPrice("");
                      setMaxPrice("");
                      setInStockOnly(false);
                      setMinRating(0);
                    }}
                    className="text-xs font-semibold text-[#795548] hover:underline"
                  >
                    Reset All
                  </button>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#263238]">Search Product</label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Name, model, brand..."
                    className="mt-1.5 w-full rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-xs outline-none focus:border-[#1B5E20]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#263238]">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-xs outline-none focus:border-[#1B5E20]"
                  >
                    <option value="All">All Categories</option>
                    {activeCategories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#263238]">Brand</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-xs outline-none focus:border-[#1B5E20]"
                  >
                    <option value="All">All Brands</option>
                    {brands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#263238]">Price Range (₹)</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="Min ₹"
                      className="rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-2.5 py-2 text-xs outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="Max ₹"
                      className="rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-2.5 py-2 text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#263238]">Minimum Rating</label>
                  <select
                    value={minRating}
                    onChange={(e) => setMinRating(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-xs outline-none"
                  >
                    <option value={0}>All Ratings</option>
                    <option value={4.5}>4.5 ★ & above</option>
                    <option value={4.0}>4.0 ★ & above</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#263238]">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#1B5E20]"
                  />
                  In Stock Only
                </label>
              </aside>

              {/* Product Grid */}
              <div className="lg:col-span-9">
                {filteredProducts.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredProducts.map(renderProductCard)}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#e5e2d5] bg-white p-12 text-center">
                    <h3 className="font-heading text-lg font-bold text-[#263238]">
                      No matching tools found
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Try clearing some filters or searching for another tool.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("All");
                        setSelectedBrand("All");
                        setMinPrice("");
                        setMaxPrice("");
                        setInStockOnly(false);
                        setMinRating(0);
                      }}
                      className="mt-4 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* PRODUCT DETAILS PAGE */}
        {page === "product" && selectedProduct && (
          <section className="animate-fade-up mx-auto max-w-7xl px-4 py-10">
            <button
              type="button"
              onClick={() => navigate("shop")}
              className="mb-6 inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E20] hover:underline"
            >
              ← Back to Shop
            </button>
            <div className="grid gap-10 rounded-2xl border border-[#e5e2d5] bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8">
              {/* Gallery */}
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#F8F7F0]">
                  <img
                    src={selectedProduct.images[galleryIndex] || selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                {selectedProduct.images.length > 1 && (
                  <div className="mt-3 flex gap-3">
                    {selectedProduct.images.map((img, idx) => (
                      <button
                        key={`gallery-thumb-${idx}`}
                        type="button"
                        onClick={() => setGalleryIndex(idx)}
                        className={`h-16 w-20 overflow-hidden rounded-xl border-2 ${
                          galleryIndex === idx ? "border-[#1B5E20]" : "border-transparent"
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#1B5E20]/10 px-2.5 py-0.5 font-semibold text-[#1B5E20]">
                    {selectedProduct.categoryName}
                  </span>
                  <span className="font-medium text-[#795548]">Brand: {selectedProduct.brand}</span>
                  <span className="text-slate-500">Model: {selectedProduct.modelNumber}</span>
                </div>
                <h1 className="font-heading mt-3 text-2xl font-bold text-[#263238] sm:text-3xl">
                  {selectedProduct.name}
                </h1>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 fill-[#8BC34A] text-[#8BC34A]" />
                  <span className="font-semibold">{selectedProduct.rating}</span>
                  <span className="text-slate-500">
                    ({selectedProduct.reviewCount} farmer reviews)
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-baseline gap-3 rounded-xl bg-[#F8F7F0] p-4">
                  <span className="font-heading text-3xl font-bold text-[#1B5E20]">
                    {formatINR(selectedProduct.price)}
                  </span>
                  {selectedProduct.originalPrice > selectedProduct.price && (
                    <>
                      <del className="text-base text-slate-400">
                        {formatINR(selectedProduct.originalPrice)}
                      </del>
                      <span className="rounded-md bg-[#8BC34A] px-2 py-0.5 text-xs font-bold text-[#1B5E20]">
                        {Math.round(
                          ((selectedProduct.originalPrice - selectedProduct.price) /
                            selectedProduct.originalPrice) *
                            100,
                        )}
                        % OFF
                      </span>
                    </>
                  )}
                  <span className="ml-auto text-xs font-medium text-slate-600">
                    +{selectedProduct.gstRate}% GST applicable
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {selectedProduct.description}
                </p>

                {/* Specs Table */}
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#e5e2d5] p-4 text-xs">
                  <div>
                    <span className="text-slate-500">Material</span>
                    <div className="font-semibold text-[#263238]">{selectedProduct.material}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Dimensions</span>
                    <div className="font-semibold text-[#263238]">{selectedProduct.dimensions}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Warranty</span>
                    <div className="font-semibold text-[#263238]">{selectedProduct.warranty}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Stock Status</span>
                    <div
                      className={`font-semibold ${
                        selectedProduct.stock > 0 ? "text-[#1B5E20]" : "text-red-600"
                      }`}
                    >
                      {selectedProduct.stock > 0
                        ? `${selectedProduct.stock} Units Available`
                        : "Out of Stock"}
                    </div>
                  </div>
                  {selectedProduct.specifications.map((spec) => (
                    <div key={spec.label}>
                      <span className="text-slate-500">{spec.label}</span>
                      <div className="font-semibold text-[#263238]">{spec.value}</div>
                    </div>
                  ))}
                </div>

                {/* Quantity + Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-xl border border-[#d8d5c5]">
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                      className="p-3 text-[#263238] hover:text-[#1B5E20]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{detailQty}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDetailQty((q) => Math.min(Math.max(1, selectedProduct.stock), q + 1))
                      }
                      className="p-3 text-[#263238] hover:text-[#1B5E20]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => addToCart(selectedProduct, detailQty)}
                    className="flex-1 rounded-xl bg-[#1B5E20] px-5 py-3 text-sm font-semibold text-white hover:bg-[#134417] disabled:bg-slate-300"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => {
                      addToCart(selectedProduct, detailQty);
                      navigate("checkout");
                    }}
                    className="flex-1 rounded-xl bg-[#795548] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5d4037] disabled:bg-slate-300"
                  >
                    Buy Now
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => shareProductOnWhatsApp(selectedProduct)}
                    aria-label={`Share ${selectedProduct.name} via WhatsApp`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1B5E20] bg-[#1B5E20]/5 px-5 py-2.5 text-sm font-semibold text-[#1B5E20] transition-colors hover:bg-[#1B5E20] hover:text-white"
                  >
                    <Share2 className="h-4 w-4" />
                    Share via WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(selectedProduct)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      wishlist.includes(selectedProduct.id)
                        ? "border-[#795548] bg-[#795548] text-white"
                        : "border-[#d8d5c5] bg-white text-[#263238] hover:border-[#795548] hover:text-[#795548]"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        wishlist.includes(selectedProduct.id) ? "fill-current" : ""
                      }`}
                    />
                    {wishlist.includes(selectedProduct.id) ? "Wishlisted" : "Wishlist"}
                  </button>
                </div>
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="mt-10 rounded-2xl border border-[#e5e2d5] bg-white p-6">
              <h2 className="font-heading text-xl font-bold text-[#263238]">
                Customer Reviews ({selectedProduct.reviews.length})
              </h2>
              {selectedProduct.reviews.length > 0 ? (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {selectedProduct.reviews.map((r) => (
                    <div key={r.id} className="rounded-xl bg-[#F8F7F0] p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-heading text-sm font-bold">{r.author}</span>
                        <span className="text-xs text-slate-500">{r.date}</span>
                      </div>
                      <div className="text-xs text-[#795548]">{r.location}</div>
                      <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Verified farmer reviews will appear here after recent dispatches.
                </p>
              )}
            </div>

            {/* Related Products */}
            <div className="mt-10">
              <h2 className="font-heading mb-6 text-xl font-bold text-[#263238]">
                Related Tools & Accessories
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleProducts
                  .filter((p) => p.id !== selectedProduct.id)
                  .slice(0, 4)
                  .map(renderProductCard)}
              </div>
            </div>
          </section>
        )}

        {/* CUSTOMER AUTHENTICATION PAGE */}
        {page === "auth" && (
          <section className="animate-fade-up mx-auto max-w-5xl px-4 py-12">
            <div className="grid overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm md:grid-cols-12">
              <div className="p-6 sm:p-10 md:col-span-7">
                <div className="mb-6 flex rounded-xl bg-[#F8F7F0] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                      setAuthSuccess("");
                    }}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all ${
                      authMode === "login" ? "bg-white text-[#1B5E20] shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setAuthError("");
                      setAuthSuccess("");
                    }}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all ${
                      authMode === "register"
                        ? "bg-white text-[#1B5E20] shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    Register
                  </button>
                </div>

                <h1 className="font-heading text-2xl font-bold text-[#263238]">
                  {authMode === "login"
                    ? "Sign In to UzhavanKart"
                    : authMode === "register"
                      ? "Create Your Farmer Account"
                      : "Reset Your Password"}
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                  {authMode === "login"
                    ? "Unified login for both farmer customers and UzhavanKart store administrators."
                    : "Access order tracking, GST invoices, and faster farm tool checkout."}
                </p>

                {authError && (
                  <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {authError}
                  </div>
                )}
                {authSuccess && (
                  <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-[#1B5E20]">
                    {authSuccess}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                  {authMode === "register" && (
                    <>
                      <div>
                        <label className="text-xs font-semibold text-[#263238]">Full Name</label>
                        <input
                          type="text"
                          value={authForm.name}
                          onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                          placeholder="Rameshwar Patil"
                          className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#263238]">
                          Mobile Number
                        </label>
                        <input
                          type="tel"
                          value={authForm.mobile}
                          onChange={(e) => setAuthForm({ ...authForm, mobile: e.target.value })}
                          placeholder="+91 98230 45120"
                          className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="text-xs font-semibold text-[#263238]">Email Address</label>
                    <input
                      type="email"
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder={
                        authMode === "login"
                          ? "farmer@example.in or admin@uzhavankart.in"
                          : "farmer@example.in"
                      }
                      className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                    />
                  </div>
                  {authMode !== "forgot" && (
                    <div>
                      <label className="text-xs font-semibold text-[#263238]">Password</label>
                      <div className="relative mt-1">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={authForm.password}
                          onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                          placeholder="Enter password"
                          className="w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#1B5E20]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-500"
                          aria-label="Toggle Password Visibility"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                  {authMode === "register" && (
                    <div>
                      <label className="text-xs font-semibold text-[#263238]">
                        Confirm Password
                      </label>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={authForm.confirmPassword}
                        onChange={(e) =>
                          setAuthForm({ ...authForm, confirmPassword: e.target.value })
                        }
                        placeholder="Re-enter password"
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                  )}
                  {authMode === "login" && (
                    <div className="flex items-center justify-between text-xs">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="accent-[#1B5E20]"
                        />
                        Remember Me
                      </label>
                      <button
                        type="button"
                        onClick={() => setAuthMode("forgot")}
                        className="font-semibold text-[#795548] hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#1B5E20] py-3 text-sm font-semibold text-white hover:bg-[#134417]"
                  >
                    {authMode === "login"
                      ? "Login"
                      : authMode === "register"
                        ? "Create Account"
                        : "Send Reset Link"}
                  </button>
                </form>

                {authMode === "login" && (
                  <div className="mt-4 rounded-xl border border-[#e5e2d5] bg-[#F8F7F0] p-3 text-xs text-slate-600">
                    <div className="font-semibold text-[#263238]">
                      Quick-fill demo credentials (then click Login above):
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError("");
                          setAuthForm({
                            ...authForm,
                            email: "rameshwar.patil@example.in",
                            password: "kisan1234",
                          });
                        }}
                        className="rounded-lg border border-[#d8d5c5] bg-white px-2.5 py-1.5 font-semibold text-[#1B5E20] hover:border-[#1B5E20]"
                      >
                        Fill User Demo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError("");
                          setAuthForm({
                            ...authForm,
                            email: settings.adminEmail,
                            password: adminPassword,
                          });
                        }}
                        className="rounded-lg border border-[#d8d5c5] bg-white px-2.5 py-1.5 font-semibold text-[#795548] hover:border-[#795548]"
                      >
                        Fill Admin Demo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden md:flex md:col-span-5 flex-col justify-between bg-[#1B5E20] p-8 text-white">
                <div>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#8BC34A]">
                    UNIFIED ACCOUNT PORTAL
                  </span>
                  <h2 className="font-heading mt-4 text-2xl font-bold">
                    One Login for Customers & Store Admin
                  </h2>
                  <ul className="mt-6 space-y-3 text-sm text-white/90">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#8BC34A]" /> Live order & courier tracking
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#8BC34A]" /> Instant GST tax invoice downloads
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#8BC34A]" /> Automatic Admin Dashboard routing
                      for store admins
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl bg-white/10 p-4 text-xs text-white/80">
                  Sign in with your customer email to shop & track orders, or use{" "}
                  <strong className="text-white">{settings.adminEmail}</strong> to open the Admin
                  Dashboard directly.
                </div>
              </div>
            </div>
          </section>
        )}

        {/* WISHLIST PAGE */}
        {page === "wishlist" && (
          <section className="animate-fade-up mx-auto max-w-7xl px-4 py-10">
            <h1 className="font-heading mb-6 text-2xl font-bold text-[#263238]">
              Saved Tools Wishlist ({wishlist.length})
            </h1>
            {wishlist.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleProducts.filter((p) => wishlist.includes(p.id)).map(renderProductCard)}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#e5e2d5] bg-white p-12 text-center">
                <p className="text-sm text-slate-600">No saved tools yet.</p>
                <button
                  type="button"
                  onClick={() => navigate("shop")}
                  className="mt-4 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Browse Farming Tools
                </button>
              </div>
            )}
          </section>
        )}

        {/* SHOPPING CART PAGE */}
        {page === "cart" && (
          <section className="animate-fade-up mx-auto max-w-7xl px-4 py-10">
            <h1 className="font-heading mb-6 text-2xl font-bold text-[#263238]">
              Shopping Cart ({cartDetails.count} items)
            </h1>
            {cartDetails.items.length > 0 ? (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  {cartDetails.items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex flex-col gap-4 rounded-2xl border border-[#e5e2d5] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-24 w-28 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <div className="text-xs font-semibold text-[#795548]">{product.brand}</div>
                        <button
                          type="button"
                          onClick={() => openProduct(product)}
                          className="font-heading text-left text-base font-bold text-[#263238] hover:text-[#1B5E20]"
                        >
                          {product.name}
                        </button>
                        <div className="mt-1 text-xs text-slate-500">
                          Unit Price: {formatINR(product.price)} · GST {product.gstRate}%
                        </div>
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex items-center rounded-lg border border-[#d8d5c5]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, -1)}
                              className="p-1.5 hover:text-[#1B5E20]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold">{quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, 1)}
                              className="p-1.5 hover:text-[#1B5E20]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="font-heading text-lg font-bold text-[#1B5E20]">
                        {formatINR(product.price * quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <aside className="h-fit rounded-2xl border border-[#e5e2d5] bg-white p-6 shadow-sm lg:col-span-4">
                  <h2 className="font-heading text-lg font-bold text-[#263238]">Order Summary</h2>
                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. KISAN10)"
                      className="flex-1 rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3 py-2 text-xs uppercase outline-none focus:border-[#1B5E20]"
                    />
                    <button
                      type="button"
                      onClick={applyCouponCode}
                      className="rounded-xl bg-[#795548] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5d4037]"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-[#1B5E20]">
                      <span className="flex items-center gap-1 font-semibold">
                        <Tag className="h-3.5 w-3.5" /> {appliedCoupon.code} applied
                      </span>
                      <button
                        type="button"
                        onClick={() => setAppliedCoupon(null)}
                        className="text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="mt-5 space-y-2.5 border-t border-[#e5e2d5] pt-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-semibold">{formatINR(cartDetails.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#1B5E20]">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(cartDetails.couponDiscount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">GST Details</span>
                      <span className="font-semibold">{formatINR(cartDetails.gstAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Delivery Charges</span>
                      <span className="font-semibold text-[#1B5E20]">
                        {cartDetails.shippingCharge === 0
                          ? "FREE"
                          : formatINR(cartDetails.shippingCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#e5e2d5] pt-3 font-heading text-lg font-bold text-[#1B5E20]">
                      <span>Grand Total</span>
                      <span>{formatINR(cartDetails.grandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPlacedOrder(null);
                      navigate("checkout");
                    }}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] py-3.5 text-sm font-semibold text-white hover:bg-[#134417]"
                  >
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </button>
                </aside>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#e5e2d5] bg-white p-12 text-center">
                <p className="text-sm text-slate-600">Your UzhavanKart shopping cart is empty.</p>
                <button
                  type="button"
                  onClick={() => navigate("shop")}
                  className="mt-4 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Explore Tools
                </button>
              </div>
            )}
          </section>
        )}

        {/* CHECKOUT & PAYMENTS PAGE */}
        {page === "checkout" && (
          <section className="animate-fade-up mx-auto max-w-6xl px-4 py-10">
            {placedOrder ? (
              <div className="animate-pop mx-auto max-w-xl rounded-2xl border border-[#e5e2d5] bg-white p-8 text-center shadow-md">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#8BC34A]/25 text-[#1B5E20]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <span className="mt-4 inline-block text-xs font-bold tracking-widest text-[#795548] uppercase">
                  Order Confirmed · {placedOrder.id}
                </span>
                <h1 className="font-heading mt-2 text-3xl font-bold text-[#263238]">
                  Thank You for Shopping with UzhavanKart!
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                  Payment Method: <strong>{placedOrder.paymentMethod}</strong> · Total Paid:{" "}
                  <strong className="text-[#1B5E20]">{formatINR(placedOrder.totalAmount)}</strong>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Tracking Number: <strong>{placedOrder.trackingNumber}</strong>
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => downloadInvoice(placedOrder, settings)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#1B5E20] px-5 py-2.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#1B5E20]/5"
                  >
                    <Download className="h-4 w-4" /> Download Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("orders")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#134417]"
                  >
                    Track My Order
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handlePlaceOrder}
                  className="space-y-6 rounded-2xl border border-[#e5e2d5] bg-white p-6 lg:col-span-7"
                >
                  <h1 className="font-heading text-2xl font-bold text-[#263238]">
                    Checkout & Delivery Details
                  </h1>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold">Full Name</label>
                      <input
                        required
                        value={checkoutForm.fullName}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, fullName: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Mobile Number</label>
                      <input
                        required
                        value={checkoutForm.mobile}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, mobile: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Email Address</label>
                      <input
                        required
                        type="email"
                        value={checkoutForm.email}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, email: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold">Delivery Address</label>
                      <input
                        required
                        value={checkoutForm.address}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, address: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">State</label>
                      <select
                        value={checkoutForm.state}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, state: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none"
                      >
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold">District</label>
                      <input
                        required
                        value={checkoutForm.district}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, district: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">PIN Code</label>
                      <input
                        required
                        pattern="\d{6}"
                        value={checkoutForm.pinCode}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, pinCode: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                  </div>

                  <div className="border-t border-[#e5e2d5] pt-5">
                    <h2 className="font-heading text-lg font-bold text-[#263238]">
                      Payment Method
                    </h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {(["UPI", "Cash on Delivery", "Bank Transfer"] as PaymentMethod[]).map(
                        (method) => (
                          <label
                            key={method}
                            className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold ${
                              checkoutForm.paymentMethod === method
                                ? "border-[#1B5E20] bg-[#1B5E20]/5 text-[#1B5E20]"
                                : "border-[#d8d5c5]"
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={checkoutForm.paymentMethod === method}
                              onChange={() =>
                                setCheckoutForm({ ...checkoutForm, paymentMethod: method })
                              }
                              className="accent-[#1B5E20]"
                            />
                            {method}
                          </label>
                        ),
                      )}
                    </div>
                    {checkoutForm.paymentMethod === "UPI" && (
                      <div className="mt-3">
                        <label className="text-xs font-semibold">
                          UPI ID (PhonePe / GPay / BHIM)
                        </label>
                        <input
                          value={checkoutForm.upiId}
                          onChange={(e) =>
                            setCheckoutForm({ ...checkoutForm, upiId: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-3.5 py-2 text-sm outline-none"
                        />
                      </div>
                    )}
                    {checkoutForm.paymentMethod === "Bank Transfer" && (
                      <div className="mt-3 rounded-xl bg-[#F8F7F0] p-3 text-xs text-slate-600">
                        NEFT / IMPS to <strong>UzhavanKart Agro Equipment Pvt Ltd</strong> · A/C
                        5020008491021 · IFSC HDFC0000421
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={cartDetails.items.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] py-3.5 text-sm font-bold text-white hover:bg-[#134417] disabled:bg-slate-300"
                  >
                    <Lock className="h-4 w-4" /> Place Order · {formatINR(cartDetails.grandTotal)}
                  </button>
                </form>

                <aside className="h-fit rounded-2xl border border-[#e5e2d5] bg-white p-6 lg:col-span-5">
                  <h2 className="font-heading text-lg font-bold text-[#263238]">Order Summary</h2>
                  <div className="mt-4 space-y-3">
                    {cartDetails.items.map(({ product, quantity }) => (
                      <div key={product.id} className="flex items-center gap-3 text-xs">
                        <img
                          src={product.images[0]}
                          alt=""
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-[#263238]">{product.name}</div>
                          <div className="text-slate-500">Qty: {quantity}</div>
                        </div>
                        <div className="font-bold text-[#1B5E20]">
                          {formatINR(product.price * quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 space-y-2 border-t border-[#e5e2d5] pt-4 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatINR(cartDetails.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#1B5E20]">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(cartDetails.couponDiscount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST Breakdown</span>
                      <span>{formatINR(cartDetails.gstAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping Charges</span>
                      <span>
                        {cartDetails.shippingCharge === 0
                          ? "FREE"
                          : formatINR(cartDetails.shippingCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#e5e2d5] pt-3 font-heading text-lg font-bold text-[#1B5E20]">
                      <span>Final Total</span>
                      <span>{formatINR(cartDetails.grandTotal)}</span>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </section>
        )}

        {/* MY ORDERS & TRACKING PAGE */}
        {page === "orders" && (
          <section className="animate-fade-up mx-auto max-w-6xl px-4 py-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#263238]">
                  My Orders & Live Tracking
                </h1>
                <p className="text-sm text-slate-600">
                  Track shipments, download GST invoices, or reorder your farming tools.
                </p>
              </div>
              {currentCustomer && (
                <button
                  type="button"
                  onClick={onLogoutCustomer}
                  className="rounded-xl border border-[#d8d5c5] bg-white px-4 py-2 text-xs font-semibold text-[#795548]"
                >
                  Sign Out ({currentCustomer.name})
                </button>
              )}
            </div>

            <div className="space-y-6">
              {orders.map((order) => {
                const stepIndex = ORDER_STEPS.indexOf(order.status);
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#e5e2d5] bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e2d5] pb-4">
                      <div>
                        <div className="font-heading text-base font-bold text-[#1B5E20]">
                          Order {order.id}
                        </div>
                        <div className="text-xs text-slate-500">
                          Ordered on {order.orderDate} · Tracking:{" "}
                          <strong className="text-[#263238]">{order.trackingNumber}</strong>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-[#F8F7F0] px-3 py-1 font-semibold text-[#795548]">
                          {order.paymentMethod} ({order.paymentStatus})
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 font-semibold ${
                            order.status === "Cancelled"
                              ? "bg-red-100 text-red-700"
                              : "bg-[#1B5E20]/10 text-[#1B5E20]"
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="font-heading text-base font-bold text-[#1B5E20]">
                          {formatINR(order.totalAmount)}
                        </span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {order.items.map((item) => (
                        <div key={item.productId} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                          <div className="text-xs">
                            <div className="font-semibold text-[#263238]">{item.name}</div>
                            <div className="text-slate-500">
                              Qty: {item.quantity} · {formatINR(item.unitPrice)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tracking Timeline */}
                    {order.status !== "Cancelled" && (
                      <div className="mt-6 overflow-x-auto pb-2">
                        <div className="flex min-w-[540px] items-center justify-between">
                          {ORDER_STEPS.map((step, idx) => {
                            const done = idx <= stepIndex;
                            return (
                              <div key={step} className="flex flex-1 items-center">
                                <div className="flex flex-col items-center text-center">
                                  <div
                                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                                      done
                                        ? "bg-[#1B5E20] text-white"
                                        : "bg-[#F8F7F0] text-slate-400 border border-[#d8d5c5]"
                                    }`}
                                  >
                                    {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                                  </div>
                                  <span
                                    className={`mt-1.5 text-[11px] font-medium ${
                                      done ? "text-[#1B5E20]" : "text-slate-400"
                                    }`}
                                  >
                                    {step}
                                  </span>
                                </div>
                                {idx < ORDER_STEPS.length - 1 && (
                                  <div
                                    className={`mx-2 h-0.5 flex-1 ${
                                      idx < stepIndex ? "bg-[#1B5E20]" : "bg-[#e5e2d5]"
                                    }`}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-[#e5e2d5] pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderModal(order)}
                        className="rounded-lg border border-[#d8d5c5] px-3 py-1.5 text-xs font-semibold text-[#263238] hover:border-[#1B5E20]"
                      >
                        View Order Details
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadInvoice(order, settings)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#1B5E20] px-3 py-1.5 text-xs font-semibold text-[#1B5E20]"
                      >
                        <Download className="h-3.5 w-3.5" /> Download Invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          order.items.forEach((item) => {
                            const p = products.find((prod) => prod.id === item.productId);
                            if (p) addToCart(p, item.quantity);
                          });
                          navigate("cart");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1B5E20] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Reorder
                      </button>
                      {order.status !== "Delivered" && order.status !== "Cancelled" && (
                        <button
                          type="button"
                          onClick={() => {
                            onCancelOrder(order.id);
                            showToast(`Order ${order.id} cancelled.`);
                          }}
                          className="ml-auto rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ABOUT US PAGE */}
        {page === "about" && (
          <section className="animate-fade-up mx-auto max-w-6xl px-4 py-12">
            <div className="rounded-2xl border border-[#e5e2d5] bg-white p-8 shadow-sm">
              <span className="text-xs font-semibold tracking-widest text-[#795548] uppercase">
                About UzhavanKart
              </span>
              <h1 className="font-heading mt-2 text-3xl font-bold text-[#1B5E20]">
                Equipping Everyday Indian Farming with Dependable Tools
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                UzhavanKart was built to make quality small and medium agricultural tools—hand
                spades, knapsack sprayers, drip irrigation kits, nursery trays, pruning shears, and
                genuine spare parts—accessible at transparent Indian Rupee (₹) prices across every
                district.
              </p>
              <div className="mt-8 grid gap-6 sm:grid-cols-3">
                <div className="rounded-xl bg-[#F8F7F0] p-5">
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">45,000+</div>
                  <div className="mt-1 text-xs text-slate-600">Farmers & Nurseries Served</div>
                </div>
                <div className="rounded-xl bg-[#F8F7F0] p-5">
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">100%</div>
                  <div className="mt-1 text-xs text-slate-600">GST Compliant Tax Billing</div>
                </div>
                <div className="rounded-xl bg-[#F8F7F0] p-5">
                  <div className="font-heading text-2xl font-bold text-[#1B5E20]">8</div>
                  <div className="mt-1 text-xs text-slate-600">Dedicated Tool Categories</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CONTACT & WHATSAPP PAGE */}
        {page === "contact" && (
          <section className="animate-fade-up mx-auto max-w-6xl px-4 py-12">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#e5e2d5] bg-white p-8 lg:col-span-7">
                <h1 className="font-heading text-2xl font-bold text-[#263238]">
                  Contact UzhavanKart Support
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Need help choosing the right sprayer, drip kit, or spare part? Message our
                  agri-tool team.
                </p>
                {contactSubmitted ? (
                  <div className="mt-6 rounded-xl bg-emerald-50 p-6 text-sm font-medium text-[#1B5E20]">
                    Thank you! Your enquiry has been received. Our team will reach out shortly.
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setContactSubmitted(true);
                      showToast("Enquiry submitted!");
                    }}
                    className="mt-6 space-y-4"
                  >
                    <input
                      required
                      placeholder="Your Full Name"
                      className="w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-4 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="Mobile Number (+91)"
                      className="w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-4 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                    />
                    <textarea
                      required
                      rows={4}
                      placeholder="Tell us which tool or spare part you need..."
                      className="w-full rounded-xl border border-[#d8d5c5] bg-[#F8F7F0] px-4 py-2.5 text-sm outline-none focus:border-[#1B5E20]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1B5E20] px-6 py-3 text-sm font-semibold text-white hover:bg-[#134417]"
                    >
                      Send Enquiry
                    </button>
                  </form>
                )}
              </div>
              <div className="space-y-4 rounded-2xl bg-[#1B5E20] p-8 text-white lg:col-span-5">
                <h2 className="font-heading text-xl font-bold">Direct Channels</h2>
                <p className="text-sm text-white/80">
                  Speak directly with our Pune warehouse & farm-tool specialists.
                </p>
                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-[#8BC34A]" /> {settings.phone}
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-[#8BC34A]" /> {settings.supportEmail}
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC34A]" /> {settings.address}
                  </div>
                </div>
                <a
                  href="https://wa.me/918004192476?text=Hello%20UzhavanKart%2C%20I%20need%20help%20choosing%20agricultural%20tools."
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#8BC34A] px-5 py-3 text-sm font-bold text-[#1B5E20]"
                >
                  <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Order Details Modal */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="animate-pop w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5e2d5] pb-3">
              <h3 className="font-heading text-lg font-bold text-[#1B5E20]">
                Order Details · {selectedOrderModal.id}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrderModal(null)}
                className="rounded-lg p-1 hover:bg-[#F8F7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <div>
                <strong>Deliver To:</strong> {selectedOrderModal.customerName},{" "}
                {selectedOrderModal.address}, {selectedOrderModal.district},{" "}
                {selectedOrderModal.state} - {selectedOrderModal.pinCode}
              </div>
              <div>
                <strong>Tracking:</strong> {selectedOrderModal.trackingNumber}
              </div>
              <div className="border-t border-[#e5e2d5] pt-2">
                {selectedOrderModal.items.map((item) => (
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
              <div className="flex justify-between border-t border-[#e5e2d5] pt-2 text-sm font-bold text-[#1B5E20]">
                <span>Grand Total (incl. GST)</span>
                <span>{formatINR(selectedOrderModal.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Button */}
      <div className="fixed bottom-5 right-5 z-40">
        {whatsappOpen && (
          <div className="animate-pop mb-3 w-72 rounded-2xl border border-[#e5e2d5] bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-bold text-[#1B5E20]">
                UzhavanKart WhatsApp Help
              </span>
              <button type="button" onClick={() => setWhatsappOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Quickly ask about sprayers, drip kits, bulk farmer orders, or spare parts.
            </p>
            <a
              href="https://wa.me/918004192476?text=Hello%20UzhavanKart%2C%20I%20would%20like%20to%20enquire%20about%20farming%20tools."
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] py-2.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Start WhatsApp Enquiry
            </a>
          </div>
        )}
        <button
          type="button"
          onClick={() => setWhatsappOpen(!whatsappOpen)}
          aria-label="WhatsApp Support"
          className="animate-whatsapp flex h-13 w-13 items-center justify-center rounded-full bg-[#1B5E20] text-white shadow-lg hover:bg-[#134417]"
        >
          <MessageCircle className="h-6 w-6 text-[#8BC34A]" />
        </button>
      </div>

      {/* 10. Footer */}
      <footer className="bg-[#263238] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo inverted onClick={() => navigate("home")} />
            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              India’s trusted online marketplace for hand farming tools, sprayers, drip irrigation
              kits, planting tools, crop protection, and genuine spare parts.
            </p>
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#8BC34A]">Shop Categories</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              {activeCategories.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(c.name);
                      navigate("shop");
                    }}
                    className="hover:text-white"
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#8BC34A]">Customer Care</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("orders")}
                  className="hover:text-white"
                >
                  My Orders & Tracking
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate("cart")} className="hover:text-white">
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("about")}
                  className="hover:text-white"
                >
                  About UzhavanKart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("contact")}
                  className="hover:text-white"
                >
                  Contact & WhatsApp
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#8BC34A]">Secure Payments</h3>
            <p className="mt-3 text-xs text-slate-300">
              All prices in Indian Rupees (₹). Accepts UPI, Cash on Delivery, and Bank Transfer.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          © 2026 UzhavanKart Agro Equipment Pvt Ltd. All prices in INR (₹).
        </div>
      </footer>
    </div>
  );
}
