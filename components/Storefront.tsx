"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Gem,
  Gift,
  Globe,
  Heart,
  Menu,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  bestSellingJewelry,
  catalog,
  categoryName,
  discountPercent,
  EDITORIAL_ASSETS,
  effectivePrice,
  formatMnt,
  giftJewelry,
  JEWELRY_CATEGORY_ID,
  JEWELRY_COLLECTIONS,
  latestArrivals,
  productUrl,
  type Product,
} from "@/lib/catalog";
import { STORE } from "@/lib/store";

interface CartItem {
  product: Product;
  qty: number;
}

interface DemoReceipt {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
}

const FLAGSHIP_RING = catalog.products.find((p) => p.id === 483406);

export default function Storefront() {
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<number | "all" | "latest" | "wishlist">(
    JEWELRY_CATEGORY_ID
  );
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [demoReceipt, setDemoReceipt] = useState<DemoReceipt | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QPay (Демо загвар)");

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "day" || attr === "night") setTheme(attr);
      try {
        const rawCart = localStorage.getItem("charm-atelier-cart");
        if (rawCart) {
          const parsed = JSON.parse(rawCart) as { id: number; qty: number }[];
          const restored = parsed
            .map((item) => {
              const product = catalog.products.find((p) => p.id === item.id);
              return product ? { product, qty: Math.max(1, item.qty) } : null;
            })
            .filter((x): x is CartItem => Boolean(x));
          setCart(restored);
        }
        const rawWish = localStorage.getItem("charm-atelier-wish");
        if (rawWish) {
          const parsedW = JSON.parse(rawWish) as number[];
          if (Array.isArray(parsedW)) setWishlist(parsedW);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "charm-atelier-cart",
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("charm-atelier-wish", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const toggleTheme = () => {
    const next = theme === "day" ? "night" : "day";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("charm-atelier-theme", next);
    } catch {
      // ignore
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2300);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      showToast(exists ? "Хадгалснаас хаслаа" : `«${product.name}» хадгаллаа`);
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast(`«${product.name}» сагсанд нэмэгдлээ`);
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setActiveImgIdx(0);
  };

  const handleHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -y * 6, ry: x * 7 });
  };

  const selectCollection = (colId: string) => {
    setCollectionFilter(colId);
    setSelectedTab(JEWELRY_CATEGORY_ID);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeCol = collectionFilter
      ? JEWELRY_COLLECTIONS.find((c) => c.id === collectionFilter)
      : null;

    let base = catalog.products;
    if (selectedTab === "latest") {
      base = latestArrivals;
    }

    const list = base.filter((p) => {
      if (activeCol && !(activeCol.productIds as readonly number[]).includes(p.id)) {
        return false;
      }
      if (selectedTab === "wishlist") {
        if (!wishlist.includes(p.id)) return false;
      } else if (typeof selectedTab === "number" && !p.categories.includes(selectedTab)) {
        return false;
      }
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    }
    return list;
  }, [selectedTab, collectionFilter, search, sortBy, wishlist]);

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + effectivePrice(i.product) * i.qty, 0);
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= STORE.freeDeliveryThreshold ? 0 : STORE.deliveryFee;
  const grandTotal = subtotal + deliveryFee;

  const submitDemoCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      showToast("Нэр, утас, хаягаа бөглөнө үү");
      return;
    }
    const orderNum = `CHARM-DEMO-${1000 + ((grandTotal + totalItems * 37) % 8999)}`;
    setDemoReceipt({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      address: customerAddress.trim(),
      paymentMethod,
      items: [...cart],
      subtotal,
      deliveryFee,
      total: grandTotal,
      createdAt: new Date().toLocaleString("mn-MN"),
    });
    setCart([]);
    setCheckoutOpen(false);
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Top Satin Ribbon */}
      <div
        style={{
          background: "#2a221b",
          color: "#dfd0bc",
          fontSize: "0.74rem",
          textAlign: "center",
          padding: "0.45rem 1rem",
          letterSpacing: "0.08em",
          borderBottom: "1px solid rgba(199, 169, 130, 0.22)",
        }}
      >
        CHARM BRAND · ҮНЭТ ЭДЛЭЛ БА ГОЁЛ ЧИМЭГЛЭЛ · 200,000 ₮-ӨӨС ДЭЭШ ХҮРГЭЛТ ҮНЭГҮЙ
      </div>

      {/* Airy Luxury Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(18px)",
          background: "var(--glass)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0.8rem 1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.85rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Цэс нээх"
              className="mobile-only btn-outline"
              style={{
                width: 36,
                height: 36,
                borderRadius: "10px",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Menu size={18} />
            </button>
            <a href="#top" style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
              <img
                src={STORE.logo}
                alt={STORE.name}
                width={40}
                height={40}
                style={{
                  borderRadius: "10px",
                  objectFit: "cover",
                  border: "1px solid var(--border-strong)",
                }}
              />
              <div>
                <div
                  className="font-editorial"
                  style={{ fontSize: "1.4rem", fontWeight: 600, letterSpacing: "0.06em", lineHeight: 1 }}
                >
                  charm
                </div>
                <div style={{ fontSize: "0.62rem", color: "var(--ink-muted)", letterSpacing: "0.24em", marginTop: 2 }}>
                  BRAND
                </div>
              </div>
            </a>
          </div>

          <nav aria-label="Үндсэн цэс" className="desktop-nav" style={{ fontSize: "0.88rem", fontWeight: 500 }}>
            <a href="#collections">Цуглуулга</a>
            <a href="#bestsellers">Шилдэг</a>
            <a href="#gifts">Бэлэг</a>
            <a href="#latest">Шинэ бараа</a>
            <a href="#catalog">Каталог</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <button
              type="button"
              onClick={() => {
                setSelectedTab("wishlist");
                setCollectionFilter(null);
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Хадгалсан бүтээгдэхүүн"
              className="btn-outline"
              style={{
                padding: "0.48rem 0.65rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                fontSize: "0.8rem",
              }}
            >
              <Heart size={15} fill={wishlist.length > 0 ? "var(--bronze)" : "none"} color="var(--bronze)" />
              {wishlist.length > 0 && <span>{wishlist.length}</span>}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "day" ? "Шөнийн горим" : "Өдрийн горим"}
              className="btn-outline"
              style={{
                padding: "0.48rem 0.65rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              {theme === "day" ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-bronze"
              style={{
                padding: "0.52rem 0.95rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.42rem",
                fontSize: "0.84rem",
              }}
            >
              <ShoppingBag size={15} />
              <span>Сагс</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: "rgba(255,255,255,0.22)",
                    padding: "0.04rem 0.42rem",
                    borderRadius: "999px",
                    fontSize: "0.75rem",
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Vogue-Style Satin Taupe-Bronze Editorial Hero */}
        <section className="charm-hero">
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              padding: "3.2rem 1.2rem 3.8rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2.8rem",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  letterSpacing: "0.18em",
                  color: "#dfd0bc",
                  textTransform: "uppercase",
                  marginBottom: "1.1rem",
                }}
              >
                <Gem size={14} color="#c7a982" />
                <span>Fine Jewelry · Ulaanbaatar</span>
              </div>

              <h1
                className="font-editorial"
                style={{
                  fontSize: "clamp(2.6rem, 5.4vw, 4.45rem)",
                  lineHeight: 1.04,
                  fontWeight: 400,
                  margin: "0 0 1.2rem",
                  letterSpacing: "-0.01em",
                }}
              >
                Нарийн хийц,{" "}
                <em style={{ color: "#dec39d", fontStyle: "italic" }}>нандин дурсамж</em>
              </h1>

              <p
                style={{
                  fontSize: "0.98rem",
                  lineHeight: 1.75,
                  color: "#dfd4c6",
                  maxWidth: 480,
                  margin: "0 0 2rem",
                }}
              >
                10 каратын байгалийн хөвд агат бөгж, дөрвөн навчит чарм зүүлт, хясаат сувд болон
                хайртай хүндээ зориулах модон хайрцагтай мэндчилгээт бэлгийн цуглуулга.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem", marginBottom: "2.2rem" }}>
                <a
                  href="#collections"
                  style={{
                    padding: "0.9rem 1.7rem",
                    borderRadius: "999px",
                    background: "#f4ede2",
                    color: "#231c16",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span>Цуглуулга үзэх</span>
                  <ArrowRight size={16} />
                </a>
                <a
                  href="#gifts"
                  style={{
                    padding: "0.9rem 1.55rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(244, 237, 226, 0.35)",
                    color: "#f7f2ea",
                    fontWeight: 500,
                    fontSize: "0.9rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                  }}
                >
                  <Gift size={16} color="#dec39d" />
                  <span>Бэлгийн хөтөч</span>
                </a>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "1.6rem",
                  flexWrap: "wrap",
                  borderTop: "1px solid rgba(244, 237, 226, 0.16)",
                  paddingTop: "1.1rem",
                  fontSize: "0.8rem",
                  color: "#d4c5b2",
                }}
              >
                <span>✦ 10K Алтлаг бөгж сет</span>
                <span>✦ Мэндчилгээт модон хайрцаг</span>
                <span>✦ 200,000 ₮+ үнэгүй хүргэлт</span>
              </div>
            </div>

            {/* Asymmetric Vogue Editorial Portrait Diptych with Restrained 3D Depth */}
            <div
              className="hero-editorial-grid"
              onMouseMove={handleHeroMove}
              onMouseLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
              style={{
                display: "grid",
                gridTemplateColumns: "1.15fr 0.85fr",
                gap: "1rem",
                alignItems: "center",
              }}
            >
              <div
                className="hero-portrait-card"
                onClick={() => {
                  const p = catalog.products.find((x) => x.id === 589015);
                  if (p) openModal(p);
                }}
                style={{
                  aspectRatio: "4 / 5",
                  cursor: "pointer",
                  transform: `rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                }}
              >
                <img
                  src={EDITORIAL_ASSETS.necklacePortrait}
                  alt="Charm Brand — Чарм Зүүлт"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: "auto 0 0 0",
                    padding: "1.2rem 1rem 0.9rem",
                    background: "linear-gradient(transparent, rgba(24, 18, 13, 0.82))",
                  }}
                >
                  <div className="font-editorial" style={{ fontSize: "1.2rem", color: "#faf5ed" }}>
                    Чарм Зүүлт
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#dec39d" }}>65,000 ₮ · Дэлгэрэнгүй →</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div
                  className="hero-portrait-card"
                  onClick={() => {
                    const p = catalog.products.find((x) => x.id === 489061);
                    if (p) openModal(p);
                  }}
                  style={{
                    aspectRatio: "4 / 5",
                    cursor: "pointer",
                    transform: `rotateX(${heroTilt.rx * 0.8}deg) rotateY(${heroTilt.ry * 0.8}deg)`,
                  }}
                >
                  <img
                    src={EDITORIAL_ASSETS.handRingPortrait}
                    alt="Charm Brand — Чарм Бөгж"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: "auto 0 0 0",
                      padding: "1rem 0.85rem 0.75rem",
                      background: "linear-gradient(transparent, rgba(24, 18, 13, 0.8))",
                    }}
                  >
                    <div className="font-editorial" style={{ fontSize: "1.08rem", color: "#faf5ed" }}>
                      Чарм Бөгж
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#dec39d" }}>69,000 ₮</div>
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(247, 242, 234, 0.08)",
                    border: "1px solid rgba(222, 195, 157, 0.28)",
                    borderRadius: "14px",
                    padding: "0.9rem 1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <img
                    src={STORE.logo}
                    alt="Charm Brand Logo"
                    width={42}
                    height={42}
                    style={{ borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                  />
                  <div style={{ fontSize: "0.76rem", color: "#e8dccb", lineHeight: 1.45 }}>
                    <strong style={{ color: "#faf5ed", display: "block" }}>Charm Brand</strong>
                    Албан ёсны гоёл чимэглэл
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Flagship Spotlight — 10K Moss Agate Ring Set */}
        {FLAGSHIP_RING && (
          <section style={{ maxWidth: 1280, margin: "0 auto", padding: "4rem 1.2rem 2rem" }}>
            <div
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "24px",
                overflow: "hidden",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                alignItems: "center",
              }}
            >
              <div
                onClick={() => openModal(FLAGSHIP_RING)}
                style={{
                  aspectRatio: "4 / 3",
                  cursor: "pointer",
                  overflow: "hidden",
                  background: "var(--bg-elevated)",
                }}
              >
                <img
                  src={EDITORIAL_ASSETS.mossAgateMacro}
                  alt={FLAGSHIP_RING.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
              <div style={{ padding: "2.2rem 2rem" }}>
                <div
                  style={{
                    fontSize: "0.74rem",
                    letterSpacing: "0.16em",
                    color: "var(--bronze)",
                    fontWeight: 700,
                    marginBottom: "0.6rem",
                  }}
                >
                  SIGNATURE PIECE · 10 КАРАТ АЛТ
                </div>
                <h2
                  className="font-editorial"
                  style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)", fontWeight: 400, margin: "0 0 0.85rem", lineHeight: 1.12 }}
                >
                  {FLAGSHIP_RING.name}
                </h2>
                <p style={{ color: "var(--ink-muted)", lineHeight: 1.7, fontSize: "0.94rem", margin: "0 0 1.4rem" }}>
                  Байгалийн өвөрмөц хээтэй хөвд агат чулууг 10 каратын алтлаг бүрэлт болон нарийн
                  шигтгээтэй хослуулсан хос бөгжний сет. Дахин давтагдашгүй байгалийн зураглалтай.
                </p>
                <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "1.55rem", fontWeight: 700, color: "var(--bronze)" }}>
                    {formatMnt(effectivePrice(FLAGSHIP_RING))}
                  </span>
                  {FLAGSHIP_RING.sale && FLAGSHIP_RING.price && (
                    <span style={{ fontSize: "0.98rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                      {formatMnt(FLAGSHIP_RING.price)}
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => addToCart(FLAGSHIP_RING)}
                    className="btn-bronze"
                    style={{ padding: "0.82rem 1.5rem", borderRadius: "999px", fontSize: "0.9rem" }}
                  >
                    Сагсанд нэмэх
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal(FLAGSHIP_RING)}
                    className="btn-outline"
                    style={{ padding: "0.82rem 1.35rem", borderRadius: "999px", fontSize: "0.9rem" }}
                  >
                    Бүх зургийг үзэх
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Featured Collections */}
        <section id="collections" style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 1.2rem" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div style={{ fontSize: "0.74rem", letterSpacing: "0.16em", color: "var(--bronze)", fontWeight: 700 }}>
              ЦУГЛУУЛГА
            </div>
            <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 400, margin: "0.35rem 0 0" }}>
              Үнэт эдлэлийн ангиллууд
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "1.3rem",
            }}
          >
            {JEWELRY_COLLECTIONS.map((col) => (
              <div
                key={col.id}
                onClick={() => selectCollection(col.id)}
                className="boutique-card"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "20px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ aspectRatio: "4 / 3", overflow: "hidden", background: "var(--bg-elevated)" }}>
                  <img
                    src={col.cover}
                    alt={col.title}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
                <div style={{ padding: "1.35rem" }}>
                  <h3 className="font-editorial" style={{ fontSize: "1.4rem", fontWeight: 500, margin: "0 0 0.4rem" }}>
                    {col.title}
                  </h3>
                  <p style={{ margin: "0 0 0.9rem", fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.6 }}>
                    {col.subtitle}
                  </p>
                  <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--bronze)", letterSpacing: "0.04em" }}>
                    {col.productIds.length} загвар үзэх →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Best-Selling Fine Jewelry */}
        <section id="bestsellers" style={{ maxWidth: 1280, margin: "0 auto", padding: "1.5rem 1.2rem 3.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.6rem" }}>
            <div>
              <div style={{ fontSize: "0.74rem", letterSpacing: "0.16em", color: "var(--bronze)", fontWeight: 700 }}>
                ШИЛДЭГ БОРЛУУЛАЛТ
              </div>
              <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 400, margin: "0.3rem 0 0" }}>
                Хамгийн эрэлттэй гоёлууд
              </h2>
            </div>
            <a href="#catalog" style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--bronze)" }}>
              Бүх гоёл үзэх →
            </a>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
              gap: "1.2rem",
            }}
          >
            {bestSellingJewelry.map((p) => {
              const wished = wishlist.includes(p.id);
              const pct = discountPercent(p);
              return (
                <article
                  key={p.id}
                  className="boutique-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "18px",
                    padding: "0.95rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 4",
                      background: "var(--bg-elevated)",
                      borderRadius: "12px",
                      overflow: "hidden",
                      cursor: "pointer",
                    }}
                  >
                    {pct && (
                      <span
                        style={{
                          position: "absolute",
                          top: 10,
                          left: 10,
                          zIndex: 2,
                          background: "var(--rose-tag)",
                          color: "#fff8f5",
                          padding: "0.2rem 0.55rem",
                          borderRadius: "999px",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                        }}
                      >
                        -{pct}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(p);
                      }}
                      aria-label="Хадгалах"
                      style={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        zIndex: 2,
                        width: 32,
                        height: 32,
                        borderRadius: "999px",
                        background: "var(--glass)",
                        border: "1px solid var(--border)",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Heart size={14} fill={wished ? "var(--bronze)" : "none"} color="var(--bronze)" />
                    </button>
                    {p.images[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        loading="lazy"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.3rem", fontSize: "0.96rem", cursor: "pointer", fontWeight: 600 }}>
                      {p.name}
                    </h3>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--bronze)", fontSize: "1.02rem" }}>
                        {formatMnt(effectivePrice(p))}
                      </span>
                      {p.sale && p.price && (
                        <span style={{ fontSize: "0.82rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                          {formatMnt(p.price)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-bronze"
                    style={{ padding: "0.64rem", borderRadius: "10px", fontSize: "0.84rem" }}
                  >
                    Сагсанд нэмэх
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Gift Recommendations */}
        <section
          id="gifts"
          style={{
            background: "var(--bg-elevated)",
            borderTop: "1px solid var(--border)",
            borderBottom: "1px solid var(--border)",
            padding: "3.5rem 1.2rem",
          }}
        >
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ marginBottom: "1.8rem" }}>
              <div style={{ fontSize: "0.74rem", letterSpacing: "0.16em", color: "var(--bronze)", fontWeight: 700 }}>
                МЭНДЧИЛГЭЭТ БЭЛГИЙН ХАЙРЦАГ
              </div>
              <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 400, margin: "0.3rem 0 0.45rem" }}>
                Хайртай хүндээ дурсгах бэлгийн сонголт
              </h2>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem", maxWidth: 620 }}>
                LED гэрэлтэй модон хайрцаг болон сэтгэлийн үгтэй мэндчилгээний карт дагалдах
                Cuban Chain болон хос соронзон бугуйвчнууд.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(245px, 1fr))",
                gap: "1.1rem",
              }}
            >
              {giftJewelry.map((p) => {
                const pct = discountPercent(p);
                return (
                  <article
                    key={p.id}
                    className="boutique-card"
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "18px",
                      padding: "0.9rem",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.7rem",
                    }}
                  >
                    <div
                      onClick={() => openModal(p)}
                      style={{
                        position: "relative",
                        aspectRatio: "1 / 1",
                        background: "var(--bg-elevated)",
                        borderRadius: "12px",
                        overflow: "hidden",
                        cursor: "pointer",
                      }}
                    >
                      {pct && (
                        <span
                          style={{
                            position: "absolute",
                            top: 8,
                            left: 8,
                            zIndex: 2,
                            background: "var(--rose-tag)",
                            color: "#fff8f5",
                            padding: "0.18rem 0.52rem",
                            borderRadius: "999px",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                          }}
                        >
                          -{pct}%
                        </span>
                      )}
                      {p.images[0] && (
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          loading="lazy"
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.95rem", cursor: "pointer" }}>
                        {p.name}
                      </h3>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "0.45rem" }}>
                        <span style={{ fontWeight: 700, color: "var(--bronze)" }}>
                          {formatMnt(effectivePrice(p))}
                        </span>
                        {p.sale && p.price && (
                          <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                            {formatMnt(p.price)}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className="btn-outline"
                      style={{ padding: "0.58rem", borderRadius: "10px", fontSize: "0.84rem" }}
                    >
                      Бэлэг болгон сонгох
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Newest Arrivals Section (Latest items added to gemcharmstore.com) */}
        <section id="latest" style={{ maxWidth: 1280, margin: "0 auto", padding: "3.5rem 1.2rem 1.5rem" }}>
          <div style={{ marginBottom: "1.6rem" }}>
            <div style={{ fontSize: "0.74rem", letterSpacing: "0.16em", color: "var(--bronze)", fontWeight: 700 }}>
              ШИНЭЭР НЭМЭГДСЭН
            </div>
            <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 400, margin: "0.3rem 0 0.35rem" }}>
              Дэлгүүрт сүүлд орсон бүтээгдэхүүнүүд
            </h2>
            <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem" }}>
              Charm Brand дэлгүүрийн хамгийн сүүлд шинэчлэгдсэн бараанууд — бүгд хямдралтай үнээр.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            {latestArrivals.map((p) => {
              const pct = discountPercent(p);
              return (
                <article
                  key={p.id}
                  className="boutique-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "16px",
                    padding: "0.85rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                  }}
                >
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 3",
                      background: "var(--bg-elevated)",
                      borderRadius: "10px",
                      padding: "0.45rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        background: "var(--bronze)",
                        color: "#faf5ed",
                        padding: "0.16rem 0.5rem",
                        borderRadius: "999px",
                        fontSize: "0.68rem",
                        fontWeight: 700,
                      }}
                    >
                      ШИНЭ {pct ? `· -${pct}%` : ""}
                    </span>
                    {p.images[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        loading="lazy"
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--ink-muted)", marginBottom: 2 }}>
                      {categoryName(p.categories[0])}
                    </div>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.92rem", cursor: "pointer" }}>
                      {p.name}
                    </h3>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "0.45rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--bronze)" }}>
                        {formatMnt(effectivePrice(p))}
                      </span>
                      {p.sale && p.price && (
                        <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                          {formatMnt(p.price)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-bronze"
                    style={{ padding: "0.55rem", borderRadius: "9px", fontSize: "0.82rem" }}
                  >
                    Сагсанд
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Full Interactive Catalog */}
        <section id="catalog" style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 1.2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.3rem" }}>
            <div>
              <div style={{ fontSize: "0.74rem", letterSpacing: "0.16em", color: "var(--bronze)", fontWeight: 700 }}>
                КАТАЛОГ
              </div>
              <h2 className="font-editorial" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", fontWeight: 400, margin: "0.25rem 0 0" }}>
                Бүх бүтээгдэхүүн ({filteredProducts.length})
              </h2>
            </div>

            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              {(
                [
                  { key: JEWELRY_CATEGORY_ID, label: "Гоёл Чимэглэл (11)" },
                  { key: "latest", label: "Шинэ бараа (6)" },
                  { key: "all", label: `Бүгд (${catalog.products.length})` },
                  { key: "wishlist", label: `Хадгалсан (${wishlist.length})` },
                ] as { key: number | "all" | "latest" | "wishlist"; label: string }[]
              ).map((tab) => {
                const active = selectedTab === tab.key && !collectionFilter;
                return (
                  <button
                    key={String(tab.key)}
                    type="button"
                    onClick={() => {
                      setSelectedTab(tab.key);
                      setCollectionFilter(null);
                    }}
                    className={active ? "btn-bronze" : "btn-outline"}
                    style={{ padding: "0.46rem 0.92rem", borderRadius: "999px", fontSize: "0.82rem" }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "14px",
              padding: "0.85rem",
              marginBottom: "1.5rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.7rem",
              alignItems: "center",
            }}
          >
            <div
              style={{
                flex: "1 1 240px",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.55rem 0.85rem",
              }}
            >
              <Search size={16} color="var(--ink-muted)" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Бөгж, зүүлт, сувд, Cuban Chain хайх..."
                style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "0.9rem" }}
              />
            </div>

            <select
              aria-label="Эрэмбэлэх"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.58rem 0.85rem",
                fontSize: "0.86rem",
              }}
            >
              <option value="featured">Онцлох дараалал</option>
              <option value="price-asc">Үнэ: Бага → Их</option>
              <option value="price-desc">Үнэ: Их → Бага</option>
            </select>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))",
              gap: "1.1rem",
            }}
          >
            {filteredProducts.map((p) => {
              const wished = wishlist.includes(p.id);
              const pct = discountPercent(p);
              return (
                <article
                  key={p.id}
                  className="boutique-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "16px",
                    padding: "0.85rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                  }}
                >
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 3",
                      background: "var(--bg-elevated)",
                      borderRadius: "12px",
                      padding: "0.45rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    {pct && (
                      <span
                        style={{
                          position: "absolute",
                          top: 8,
                          left: 8,
                          background: "var(--rose-tag)",
                          color: "#fff8f5",
                          padding: "0.16rem 0.5rem",
                          borderRadius: "999px",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                        }}
                      >
                        -{pct}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(p);
                      }}
                      aria-label="Хадгалах"
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        width: 30,
                        height: 30,
                        borderRadius: "999px",
                        background: "var(--glass)",
                        border: "1px solid var(--border)",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Heart size={14} fill={wished ? "var(--bronze)" : "none"} color="var(--bronze)" />
                    </button>
                    {p.images[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        loading="lazy"
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                      />
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--ink-muted)", marginBottom: 2 }}>
                      {categoryName(p.categories[0])}
                    </div>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.3rem", fontSize: "0.94rem", cursor: "pointer" }}>
                      {p.name}
                    </h3>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "0.45rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--bronze)" }}>
                        {formatMnt(effectivePrice(p))}
                      </span>
                      {p.sale && p.price && (
                        <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                          {formatMnt(p.price)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.45rem" }}>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className="btn-bronze"
                      style={{ flex: 1, padding: "0.55rem", borderRadius: "9px", fontSize: "0.82rem" }}
                    >
                      Сагсанд
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(p)}
                      className="btn-outline"
                      style={{ padding: "0.55rem 0.75rem", borderRadius: "9px", fontSize: "0.82rem" }}
                    >
                      Үзэх
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Trust Pillars */}
        <section style={{ maxWidth: 1280, margin: "0 auto", padding: "1rem 1.2rem 4rem" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            {[
              { icon: ShieldCheck, title: "Жинхэнэ гэрэл зураг", desc: "Charm Brand-ийн өөрийн студийн бодит зураг, үнэн зөв үнэ." },
              { icon: Gift, title: "Тансаг бэлгийн савлагаа", desc: "Модон LED хайрцаг болон сэтгэлийн үгтэй мэндчилгээний карт." },
              { icon: Truck, title: "Үнэгүй хүргэлт", desc: "200,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй (бусад үед 6,000 ₮)." },
              { icon: Sparkles, title: "Демо захиалга турших", desc: "Сагс болон захиалгын урсгалыг шууд туршиж үзэх боломжтой." },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  padding: "1.25rem",
                }}
              >
                <item.icon size={20} color="var(--bronze)" />
                <div style={{ fontWeight: 700, marginTop: "0.6rem", marginBottom: "0.3rem" }}>{item.title}</div>
                <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", lineHeight: 1.55 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        style={{
          background: "#231c16",
          color: "#f4ede2",
          borderTop: "1px solid rgba(199, 169, 130, 0.28)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "2.6rem 1.2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1.5rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <img
              src={STORE.logo}
              alt={STORE.name}
              width={52}
              height={52}
              style={{ borderRadius: "10px", objectFit: "cover", border: "1px solid rgba(222, 195, 157, 0.35)" }}
            />
            <div>
              <div className="font-editorial" style={{ fontSize: "1.35rem", letterSpacing: "0.08em" }}>
                charm BRAND
              </div>
              <div style={{ fontSize: "0.84rem", color: "#d4c5b2", marginTop: 4 }}>
                Утас: <a href={STORE.phoneHref}>{STORE.phone}</a> · Имэйл: {STORE.email}
              </div>
              <div style={{ fontSize: "0.74rem", color: "#a69582", marginTop: 4 }}>
                Танилцуулга демо вэбсайт — бодит төлбөр тооцоо хийгдэхгүй.
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <a
              href={STORE.facebookUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "0.55rem 0.95rem",
                borderRadius: "999px",
                border: "1px solid rgba(244,237,226,0.25)",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.84rem",
              }}
            >
              <Globe size={15} />
              <span>Facebook</span>
            </a>
            <a
              href={STORE.instagramUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "0.55rem 0.95rem",
                borderRadius: "999px",
                border: "1px solid rgba(244,237,226,0.25)",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.84rem",
              }}
            >
              <Globe size={15} />
              <span>Instagram</span>
            </a>
            <a
              href={STORE.phoneHref}
              style={{
                padding: "0.55rem 1.05rem",
                borderRadius: "999px",
                background: "#c7a982",
                color: "#1c150f",
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.84rem",
              }}
            >
              <Phone size={15} />
              <span>{STORE.phone}</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(22, 18, 15, 0.72)",
            backdropFilter: "blur(5px)",
            display: "flex",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(300px, 82vw)",
              height: "100%",
              background: "#231c16",
              color: "#f4ede2",
              padding: "1.4rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="font-editorial" style={{ fontSize: "1.35rem", letterSpacing: "0.08em" }}>charm</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Хаах"
                style={{ background: "transparent", border: "none", color: "#f4ede2", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>
            {[
              { href: "#collections", label: "Цуглуулга" },
              { href: "#bestsellers", label: "Шилдэг борлуулалт" },
              { href: "#gifts", label: "Бэлгийн санал" },
              { href: "#latest", label: "Сүүлд орсон бараа" },
              { href: "#catalog", label: "Бүрэн каталог" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{ padding: "0.65rem 0", borderBottom: "1px solid rgba(244,237,226,0.12)", fontSize: "0.96rem" }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveProduct(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(22, 18, 15, 0.76)",
            backdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "20px",
              maxWidth: 780,
              width: "100%",
              padding: "1.4rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "1.4rem",
              position: "relative",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              aria-label="Хаах"
              className="btn-outline"
              style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}
            >
              <X size={17} />
            </button>

            <div>
              <div
                style={{
                  aspectRatio: "4 / 3",
                  background: "var(--bg-elevated)",
                  borderRadius: "14px",
                  padding: "0.65rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {activeProduct.images[activeImgIdx] && (
                  <img
                    src={activeProduct.images[activeImgIdx]}
                    alt={activeProduct.name}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  />
                )}
              </div>
              {activeProduct.images.length > 1 && (
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.6rem", overflowX: "auto" }}>
                  {activeProduct.images.slice(0, 8).map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: "8px",
                        padding: 2,
                        border: `2px solid ${i === activeImgIdx ? "var(--bronze)" : "var(--border)"}`,
                        cursor: "pointer",
                        background: "var(--bg-elevated)",
                        flexShrink: 0,
                      }}
                    >
                      <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bronze)", fontWeight: 700, letterSpacing: "0.08em" }}>
                  {categoryName(activeProduct.categories[0]) || "CHARM BRAND"}
                </div>
                <h3 className="font-editorial" style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.55rem", fontWeight: 500 }}>
                  {activeProduct.name}
                </h3>
                <div style={{ display: "flex", alignItems: "baseline", gap: "0.65rem", marginBottom: "0.85rem" }}>
                  <span style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--bronze)" }}>
                    {formatMnt(effectivePrice(activeProduct))}
                  </span>
                  {activeProduct.sale && activeProduct.price && (
                    <span style={{ fontSize: "0.95rem", color: "var(--ink-muted)", textDecoration: "line-through" }}>
                      {formatMnt(activeProduct.price)}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.65 }}>
                  {activeProduct.shortDescription ||
                    "Тансаг бэлгийн савлагаатай. 200,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй."}
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="btn-bronze"
                  style={{ padding: "0.82rem", borderRadius: "12px" }}
                >
                  Сагсанд нэмэх
                </button>
                <a
                  href={productUrl(activeProduct)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                  style={{ padding: "0.72rem", borderRadius: "12px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.85rem" }}
                >
                  <span>gemcharmstore.com дээр үзэх</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setCartOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 70,
            background: "rgba(22, 18, 15, 0.68)",
            backdropFilter: "blur(5px)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(430px, 100vw)",
              height: "100%",
              background: "var(--surface)",
              borderLeft: "1px solid var(--border-strong)",
              display: "flex",
              flexDirection: "column",
              padding: "1.2rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.9rem", borderBottom: "1px solid var(--border)" }}>
              <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>Миний сагс ({totalItems})</div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Хаах"
                className="btn-outline"
                style={{ width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}
              >
                <X size={17} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "1rem 0", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", color: "var(--ink-muted)", marginTop: "3rem" }}>
                  Таны сагс хоосон байна.
                </div>
              ) : (
                cart.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      gap: "0.7rem",
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      padding: "0.7rem",
                      alignItems: "center",
                    }}
                  >
                    {product.images[0] && (
                      <img src={product.images[0]} alt={product.name} style={{ width: 54, height: 54, borderRadius: "8px", objectFit: "contain" }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.86rem" }}>{product.name}</div>
                      <div style={{ fontSize: "0.84rem", color: "var(--bronze)", fontWeight: 700 }}>
                        {formatMnt(effectivePrice(product))}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <button type="button" onClick={() => updateQty(product.id, -1)} className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}>
                        <Minus size={13} />
                      </button>
                      <span style={{ minWidth: 18, textAlign: "center", fontWeight: 600, fontSize: "0.86rem" }}>{qty}</span>
                      <button type="button" onClick={() => updateQty(product.id, 1)} className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}>
                        <Plus size={13} />
                      </button>
                      <button type="button" onClick={() => removeFromCart(product.id)} aria-label="Устгах" className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                  <span>Барааны дүн</span>
                  <span>{formatMnt(subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                  <span>Хүргэлт</span>
                  <span>{deliveryFee === 0 ? "Үнэгүй" : formatMnt(deliveryFee)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.06rem" }}>
                  <span>Нийт дүн</span>
                  <span style={{ color: "var(--bronze)" }}>{formatMnt(grandTotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="btn-bronze"
                  style={{ padding: "0.85rem", borderRadius: "12px", marginTop: 4 }}
                >
                  Захиалга өгөх (Демо)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Demo Checkout Modal */}
      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setCheckoutOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 75,
            background: "rgba(22, 18, 15, 0.78)",
            backdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={submitDemoCheckout}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "20px",
              maxWidth: 500,
              width: "100%",
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.9rem",
              maxHeight: "92vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 className="font-editorial" style={{ margin: 0, fontSize: "1.55rem", fontWeight: 500 }}>
                Демо захиалга баталгаажуулах
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="btn-outline"
                style={{ width: 32, height: 32, borderRadius: "999px", display: "grid", placeItems: "center" }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                background: "var(--bronze-soft)",
                border: "1px solid var(--border-strong)",
                borderRadius: "10px",
                padding: "0.65rem 0.85rem",
                fontSize: "0.8rem",
              }}
            >
              <strong>Анхааруулга (Демо):</strong> Энэ нь танилцуулгын загвар тул бодит QPay төлбөр
              болон И-Баримт үүсэхгүй.
            </div>

            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Таны нэр *</span>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Жишээ: Б. Саран"
                style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Утасны дугаар *</span>
              <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9911-XXXX"
                style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Хүргэлтийн хаяг *</span>
              <textarea
                required
                rows={2}
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Дүүрэг, хороо, байр, орц..."
                style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)", resize: "vertical" }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Төлбөрийн хэлбэр (Загвар)</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }}
              >
                <option value="QPay (Демо загвар)">QPay (Демо загвар)</option>
                <option value="Банкны карт (Демо загвар)">Банкны карт (Демо загвар)</option>
                <option value="Хүргэлтээр төлөх (Демо загвар)">Хүргэлтээр төлөх (Демо загвар)</option>
              </select>
            </label>

            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.02rem", paddingTop: 6, borderTop: "1px solid var(--border)" }}>
              <span>Нийт төлөх (Демо)</span>
              <span style={{ color: "var(--bronze)" }}>{formatMnt(grandTotal)}</span>
            </div>

            <button type="submit" className="btn-bronze" style={{ padding: "0.85rem", borderRadius: "12px" }}>
              Демо захиалга илгээх
            </button>
          </form>
        </div>
      )}

      {/* Simulated Order Confirmation Receipt */}
      {demoReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDemoReceipt(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 85,
            background: "rgba(22, 18, 15, 0.8)",
            backdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "20px",
              maxWidth: 480,
              width: "100%",
              padding: "1.6rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.9rem",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <CheckCircle2 size={42} color="var(--bronze)" style={{ marginBottom: 6 }} />
              <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--rose-tag)", letterSpacing: "0.08em" }}>
                СИМУЛЯЦИ · БОДИТ ТӨЛБӨР БИШ
              </div>
              <h3 className="font-editorial" style={{ margin: "0.3rem 0", fontSize: "1.6rem", fontWeight: 500 }}>
                Демо захиалга баталгаажлаа
              </h3>
              <div style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>
                Захиалгын дугаар: <strong>{demoReceipt.orderNumber}</strong>
              </div>
            </div>

            <div
              style={{
                background: "var(--bg-elevated)",
                borderRadius: "12px",
                padding: "0.9rem",
                fontSize: "0.84rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.35rem",
              }}
            >
              <div><strong>Хүлээн авагч:</strong> {demoReceipt.customerName} ({demoReceipt.phone})</div>
              <div><strong>Хаяг:</strong> {demoReceipt.address}</div>
              <div><strong>Төлбөр:</strong> {demoReceipt.paymentMethod}</div>
              <div><strong>Огноо:</strong> {demoReceipt.createdAt}</div>
              <div style={{ borderTop: "1px solid var(--border)", marginTop: 6, paddingTop: 6, fontWeight: 700 }}>
                Нийт дүн: {formatMnt(demoReceipt.total)} (Демо баримт)
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDemoReceipt(null)}
              className="btn-bronze"
              style={{ padding: "0.8rem", borderRadius: "12px" }}
            >
              Дэлгүүр рүү буцах
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 22,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 90,
            background: "var(--ink)",
            color: "var(--bg)",
            padding: "0.65rem 1.15rem",
            borderRadius: "999px",
            fontSize: "0.84rem",
            fontWeight: 600,
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
