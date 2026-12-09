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
  effectivePrice,
  formatMnt,
  giftJewelry,
  JEWELRY_CATEGORY_ID,
  JEWELRY_COLLECTIONS,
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

export default function Storefront() {
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<number | "all" | "wishlist">(JEWELRY_CATEGORY_ID);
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
        const rawCart = localStorage.getItem("charm-demo-cart");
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
        const rawWish = localStorage.getItem("charm-demo-wishlist");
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
        "charm-demo-cart",
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("charm-demo-wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const toggleTheme = () => {
    const next = theme === "day" ? "night" : "day";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("charm-demo-theme", next);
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
      showToast(exists ? `Хадгалснаас хаслаа` : `«${product.name}» хадгаллаа`);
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

  const selectCollection = (colId: string) => {
    setCollectionFilter(colId);
    setSelectedCat(JEWELRY_CATEGORY_ID);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeCol = collectionFilter
      ? JEWELRY_COLLECTIONS.find((c) => c.id === collectionFilter)
      : null;

    const list = catalog.products.filter((p) => {
      if (activeCol && !(activeCol.productIds as readonly number[]).includes(p.id)) {
        return false;
      }
      if (selectedCat === "wishlist") {
        if (!wishlist.includes(p.id)) return false;
      } else if (selectedCat !== "all" && !p.categories.includes(selectedCat)) {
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
  }, [selectedCat, collectionFilter, search, sortBy, wishlist]);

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
      {/* Demo Ribbon */}
      <div
        style={{
          background: "#0b1c17",
          color: "#d2a878",
          fontSize: "0.75rem",
          textAlign: "center",
          padding: "0.42rem 1rem",
          borderBottom: "1px solid rgba(210, 168, 120, 0.22)",
          letterSpacing: "0.04em",
        }}
      >
        CHARM BRAND · ТАНИЛЦУУЛГА ДЕМО ВЭБСАЙТ · 200,000 ₮-ӨӨС ДЭЭШ ХҮРГЭЛТ ҮНЭГҮЙ
      </div>

      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(18px)",
          background: "var(--glass)",
          color: "#f4efe6",
          borderBottom: "1px solid rgba(244, 239, 230, 0.12)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0.75rem 1.1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Цэс нээх"
              className="mobile-only"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "10px",
                width: 36,
                height: 36,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Menu size={18} />
            </button>
            <a href="#top" style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <img
                src={STORE.logo}
                alt={STORE.name}
                width={38}
                height={38}
                style={{
                  borderRadius: "10px",
                  objectFit: "cover",
                  border: "1px solid rgba(210, 168, 120, 0.45)",
                }}
              />
              <div>
                <div className="font-serif-editorial" style={{ fontWeight: 700, letterSpacing: "0.12em", fontSize: "1.02rem" }}>
                  CHARM BRAND
                </div>
                <div style={{ fontSize: "0.66rem", color: "#b6cbc3", letterSpacing: "0.08em" }}>
                  JEWELRY ATELIER
                </div>
              </div>
            </a>
          </div>

          <nav aria-label="Үндсэн цэс" className="desktop-nav" style={{ fontSize: "0.88rem", fontWeight: 500 }}>
            <a href="#about">Тухай</a>
            <a href="#collections">Цуглуулга</a>
            <a href="#bestsellers">Шилдэг</a>
            <a href="#gifts">Бэлэг</a>
            <a href="#catalog">Каталог</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <button
              type="button"
              onClick={() => {
                setSelectedCat("wishlist");
                setCollectionFilter(null);
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Хадгалсан бүтээгдэхүүн"
              style={{
                padding: "0.48rem 0.65rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                fontSize: "0.8rem",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                color: "#f4efe6",
                cursor: "pointer",
              }}
            >
              <Heart size={15} fill={wishlist.length > 0 ? "#d2a878" : "none"} color="#d2a878" />
              {wishlist.length > 0 && <span>{wishlist.length}</span>}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "day" ? "Шөнийн горим" : "Өдрийн горим"}
              style={{
                padding: "0.48rem 0.65rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                fontSize: "0.8rem",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                color: "#f4efe6",
                cursor: "pointer",
              }}
            >
              {theme === "day" ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-emerald"
              style={{
                padding: "0.5rem 0.9rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.84rem",
              }}
            >
              <ShoppingBag size={15} />
              <span>Сагс</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: "rgba(255,255,255,0.22)",
                    padding: "0.05rem 0.42rem",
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
        {/* Editorial Atelier Hero — Architectural Emblem, No Random Products */}
        <section className="atelier-hero">
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              padding: "3.4rem 1.2rem 3.8rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "2.8rem",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  fontSize: "0.76rem",
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  color: "#d2a878",
                  textTransform: "uppercase",
                  marginBottom: "1rem",
                }}
              >
                <Gem size={14} />
                <span>Fine Jewelry · Ulaanbaatar</span>
              </div>

              <h1
                className="font-serif-editorial"
                style={{
                  fontSize: "clamp(2.3rem, 5vw, 4rem)",
                  lineHeight: 1.08,
                  fontWeight: 400,
                  margin: "0 0 1.2rem",
                }}
              >
                Хугацаанаас үл хамаарах{" "}
                <em style={{ color: "#d2a878", fontStyle: "italic" }}>тансаг хийц</em> ба дурсамж
              </h1>

              <p
                style={{
                  fontSize: "1rem",
                  lineHeight: 1.72,
                  color: "#c2d4cd",
                  maxWidth: 500,
                  margin: "0 0 1.9rem",
                }}
              >
                10 каратын алтан бөгж, байгалийн сувдан зүүлт, хайртай хүндээ зориулах бэлгийн
                цуглуулга. Charm Brand-ийн шинэ үеийн дижитал бутиктай танилцаарай.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem" }}>
                <a
                  href="#collections"
                  className="btn-emerald"
                  style={{
                    padding: "0.9rem 1.65rem",
                    borderRadius: "999px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontSize: "0.92rem",
                  }}
                >
                  <span>Цуглуулга үзэх</span>
                  <ArrowRight size={16} />
                </a>
                <a
                  href="#gifts"
                  style={{
                    padding: "0.9rem 1.5rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(210, 168, 120, 0.45)",
                    color: "#f4efe6",
                    fontSize: "0.92rem",
                    fontWeight: 500,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                  }}
                >
                  <Gift size={16} color="#d2a878" />
                  <span>Бэлгийн хөтөч</span>
                </a>
              </div>
            </div>

            {/* Architectural Atelier Emblem Arch */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                className="atelier-arch"
                style={{
                  width: "min(370px, 100%)",
                  padding: "2.6rem 2rem 2.2rem",
                  textAlign: "center",
                }}
              >
                <img
                  src={STORE.logo}
                  alt={STORE.name}
                  style={{
                    width: 112,
                    height: 112,
                    borderRadius: "999px",
                    objectFit: "cover",
                    border: "2px solid rgba(210, 168, 120, 0.65)",
                    boxShadow: "0 16px 40px rgba(0, 0, 0, 0.45)",
                    marginBottom: "1.2rem",
                  }}
                />
                <div
                  className="font-serif-editorial"
                  style={{ fontSize: "1.55rem", letterSpacing: "0.1em", marginBottom: "0.45rem" }}
                >
                  CHARM BRAND
                </div>
                <div style={{ fontSize: "0.84rem", color: "#c2d4cd", lineHeight: 1.6, marginBottom: "1.3rem" }}>
                  Алт, сувд болон нарийн ур хийцтэй гоёл чимэглэлийн сонгомол цуглуулга
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "0.75rem",
                    borderTop: "1px solid rgba(210, 168, 120, 0.22)",
                    paddingTop: "1rem",
                    fontSize: "0.78rem",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: "#d2a878", fontSize: "1.05rem" }}>10K</div>
                    <div style={{ color: "#b6cbc3" }}>Алтлаг бөгж сет</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: "#d2a878", fontSize: "1.05rem" }}>200K+</div>
                    <div style={{ color: "#b6cbc3" }}>Үнэгүй хүргэлт</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Introduction */}
        <section
          id="about"
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "3.5rem 1.2rem 2rem",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "0.75rem", letterSpacing: "0.14em", color: "var(--bronze)", fontWeight: 700 }}>
            БРЭНДИЙН ТУХАЙ
          </div>
          <h2
            className="font-serif-editorial"
            style={{ fontSize: "clamp(1.7rem, 3vw, 2.45rem)", fontWeight: 400, margin: "0.5rem 0 1rem" }}
          >
            Өдөр тутмын энгийн мөчийг онцгой болгох ур хийц
          </h2>
          <p
            style={{
              maxWidth: 680,
              margin: "0 auto",
              color: "var(--ink-muted)",
              lineHeight: 1.75,
              fontSize: "0.98rem",
            }}
          >
            Charm Brand нь нарийн хийцтэй бөгж, сувдан зүүлт болон хайртай дотны хүмүүстээ дурсгах
            бэлгийн гоёл чимэглэлийг нэг дор багтаасан брэнд юм. Загвар бүр нь гоёмсог савлагаатайгаар
            таны гарт хүрнэ.
          </p>
        </section>

        {/* Featured Collections */}
        <section
          id="collections"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "2rem 1.2rem 3rem" }}
        >
          <div style={{ marginBottom: "1.4rem" }}>
            <div style={{ fontSize: "0.75rem", letterSpacing: "0.12em", color: "var(--accent)", fontWeight: 700 }}>
              ОНЦЛОХ ЦУГЛУУЛГА
            </div>
            <h2 className="font-serif-editorial" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)", fontWeight: 400, margin: "0.3rem 0 0" }}>
              Төрлөөр нь сонгох
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.2rem",
            }}
          >
            {JEWELRY_COLLECTIONS.map((col) => (
              <div
                key={col.id}
                onClick={() => selectCollection(col.id)}
                className="editorial-card"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "20px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    aspectRatio: "16 / 10",
                    background: "var(--bg-elevated)",
                    padding: "0.85rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={col.cover}
                    alt={col.title}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: "10px" }}
                  />
                </div>
                <div style={{ padding: "1.25rem" }}>
                  <div className="font-serif-editorial" style={{ fontSize: "1.22rem", marginBottom: 6 }}>
                    {col.title}
                  </div>
                  <p style={{ margin: "0 0 0.85rem", fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.55 }}>
                    {col.subtitle}
                  </p>
                  <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--accent)" }}>
                    {col.productIds.length} загвар үзэх →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Best-Selling Jewelry */}
        <section
          id="bestsellers"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "1.5rem 1.2rem 3rem" }}
        >
          <div style={{ marginBottom: "1.4rem" }}>
            <div style={{ fontSize: "0.75rem", letterSpacing: "0.12em", color: "var(--accent)", fontWeight: 700 }}>
              ШИЛДЭГ БОРЛУУЛАЛТ
            </div>
            <h2 className="font-serif-editorial" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)", fontWeight: 400, margin: "0.3rem 0 0" }}>
              Хамгийн их таалагдсан гоёлууд
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(245px, 1fr))",
              gap: "1.1rem",
            }}
          >
            {bestSellingJewelry.map((p) => {
              const wished = wishlist.includes(p.id);
              return (
                <article
                  key={p.id}
                  className="editorial-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "18px",
                    padding: "0.95rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.7rem",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 3",
                      background: "var(--bg-elevated)",
                      borderRadius: "12px",
                      padding: "0.6rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                    onClick={() => openModal(p)}
                  >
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
                        width: 32,
                        height: 32,
                        borderRadius: "999px",
                        background: "var(--surface)",
                        border: "1px solid var(--border)",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Heart size={15} fill={wished ? "var(--accent)" : "none"} color="var(--accent)" />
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
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.3rem", fontSize: "0.95rem", cursor: "pointer" }}>
                      {p.name}
                    </h3>
                    <div style={{ fontWeight: 700, color: "var(--accent)", fontSize: "1.02rem" }}>
                      {formatMnt(effectivePrice(p))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-emerald"
                    style={{ padding: "0.62rem", borderRadius: "10px", fontSize: "0.84rem" }}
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
            padding: "3rem 1.2rem",
          }}
        >
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ marginBottom: "1.4rem" }}>
              <div style={{ fontSize: "0.75rem", letterSpacing: "0.12em", color: "var(--bronze)", fontWeight: 700 }}>
                БЭЛГИЙН САНАЛ
              </div>
              <h2 className="font-serif-editorial" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)", fontWeight: 400, margin: "0.3rem 0 0.4rem" }}>
                Хайртай хүндээ дурсгах утга учиртай бэлэг
              </h2>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem" }}>
                Бэлгийн гоёмсог хайрцаг, мэндчилгээний карттайгаар хүргүүлэх боломжтой.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: "1rem",
              }}
            >
              {giftJewelry.map((p) => (
                <article
                  key={p.id}
                  className="editorial-card"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "16px",
                    padding: "0.9rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                  }}
                >
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      aspectRatio: "4 / 3",
                      background: "var(--bg-elevated)",
                      borderRadius: "10px",
                      padding: "0.55rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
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
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.94rem", cursor: "pointer" }}>
                      {p.name}
                    </h3>
                    <div style={{ fontWeight: 700, color: "var(--accent)" }}>
                      {formatMnt(effectivePrice(p))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-ghost"
                    style={{ padding: "0.58rem", borderRadius: "10px", fontSize: "0.84rem", fontWeight: 600 }}
                  >
                    Бэлэг болгон сонгох
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Promotional Banner */}
        <section style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 1.2rem 1rem" }}>
          <div
            style={{
              background: "linear-gradient(135deg, #102a22, #1b4639)",
              color: "#f4efe6",
              borderRadius: "24px",
              padding: "2rem 1.8rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.2rem",
              border: "1px solid rgba(210, 168, 120, 0.32)",
            }}
          >
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", color: "#d2a878", fontSize: "0.8rem", fontWeight: 700 }}>
                <Sparkles size={15} />
                <span>ОНЦГОЙ УРАМШУУЛАЛ</span>
              </div>
              <h3 className="font-serif-editorial" style={{ margin: "0.4rem 0 0.35rem", fontSize: "1.6rem", fontWeight: 400 }}>
                200,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй
              </h3>
              <p style={{ margin: 0, color: "#c2d4cd", fontSize: "0.9rem" }}>
                Стандарт хүргэлт 6,000 ₮ · Сагсанд нэмээд демо захиалгын урсгалыг шууд туршаарай.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-emerald"
              style={{ padding: "0.82rem 1.45rem", borderRadius: "999px", fontSize: "0.9rem" }}
            >
              Сагс нээх ({totalItems})
            </button>
          </div>
        </section>

        {/* Full Catalog */}
        <section
          id="catalog"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "2.5rem 1.2rem" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1.2rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.75rem", letterSpacing: "0.12em", color: "var(--accent)", fontWeight: 700 }}>
                БҮРЭН КАТАЛОГ
              </div>
              <h2 className="font-serif-editorial" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)", fontWeight: 400, margin: "0.25rem 0 0" }}>
                Бүтээгдэхүүнүүд ({filteredProducts.length})
              </h2>
            </div>

            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat(JEWELRY_CATEGORY_ID);
                  setCollectionFilter(null);
                }}
                className={selectedCat === JEWELRY_CATEGORY_ID && !collectionFilter ? "btn-emerald" : "btn-ghost"}
                style={{ padding: "0.45rem 0.9rem", borderRadius: "999px", fontSize: "0.82rem", fontWeight: 600 }}
              >
                Гоёл Чимэглэл
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat("all");
                  setCollectionFilter(null);
                }}
                className={selectedCat === "all" && !collectionFilter ? "btn-emerald" : "btn-ghost"}
                style={{ padding: "0.45rem 0.9rem", borderRadius: "999px", fontSize: "0.82rem", fontWeight: 600 }}
              >
                Бүх бараа ({catalog.products.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat("wishlist");
                  setCollectionFilter(null);
                }}
                className={selectedCat === "wishlist" ? "btn-emerald" : "btn-ghost"}
                style={{ padding: "0.45rem 0.9rem", borderRadius: "999px", fontSize: "0.82rem", fontWeight: 600 }}
              >
                Хадгалсан ({wishlist.length})
              </button>
            </div>
          </div>

          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "14px",
              padding: "0.85rem",
              marginBottom: "1.4rem",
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
                padding: "0.55rem 0.8rem",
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

          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--ink-muted)" }}>
              Тохирох бүтээгдэхүүн олдсонгүй.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
                gap: "1rem",
              }}
            >
              {filteredProducts.map((p) => {
                const wished = wishlist.includes(p.id);
                return (
                  <article
                    key={p.id}
                    className="editorial-card"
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
                        padding: "0.55rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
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
                          background: "var(--surface)",
                          border: "1px solid var(--border)",
                          display: "grid",
                          placeItems: "center",
                          cursor: "pointer",
                        }}
                      >
                        <Heart size={14} fill={wished ? "var(--accent)" : "none"} color="var(--accent)" />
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
                      <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)", marginBottom: 2 }}>
                        {categoryName(p.categories[0])}
                      </div>
                      <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.3rem", fontSize: "0.94rem", cursor: "pointer" }}>
                        {p.name}
                      </h3>
                      <div style={{ fontWeight: 700, color: "var(--accent)" }}>
                        {formatMnt(effectivePrice(p))}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.45rem" }}>
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="btn-emerald"
                        style={{ flex: 1, padding: "0.55rem", borderRadius: "9px", fontSize: "0.82rem" }}
                      >
                        Сагсанд
                      </button>
                      <button
                        type="button"
                        onClick={() => openModal(p)}
                        className="btn-ghost"
                        style={{ padding: "0.55rem 0.75rem", borderRadius: "9px", fontSize: "0.82rem" }}
                      >
                        Үзэх
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Trust Pillars */}
        <section style={{ maxWidth: 1280, margin: "0 auto", padding: "1.5rem 1.2rem 3.5rem" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            {[
              { icon: ShieldCheck, title: "Баталгаат чанар", desc: "Шалгагдсан хийц, бодит зураг, үнэн зөв мэдээлэл." },
              { icon: Gift, title: "Тансаг бэлгийн савлагаа", desc: "Захиалга бүр гоёмсог хайрцагтайгаар хүргэгдэнэ." },
              { icon: Truck, title: "Найдвартай хүргэлт", desc: "6,000 ₮ · 200,000 ₮-өөс дээш үнэгүй хүргэлт." },
              { icon: Phone, title: "Шууд зөвлөгөө", desc: `${STORE.phone} дугаараар хэмжээ, загварын зөвлөгөө авна.` },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  padding: "1.2rem",
                }}
              >
                <item.icon size={20} color="var(--accent)" />
                <div style={{ fontWeight: 700, marginTop: "0.6rem", marginBottom: "0.3rem" }}>{item.title}</div>
                <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", lineHeight: 1.55 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Professional Footer */}
      <footer
        style={{
          background: "#0b1c17",
          color: "#f4efe6",
          borderTop: "1px solid rgba(210, 168, 120, 0.25)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "2.5rem 1.2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1.5rem",
          }}
        >
          <div>
            <div className="font-serif-editorial" style={{ fontSize: "1.2rem", letterSpacing: "0.1em" }}>
              CHARM BRAND
            </div>
            <div style={{ fontSize: "0.84rem", color: "#b6cbc3", marginTop: 6 }}>
              Утас: <a href={STORE.phoneHref}>{STORE.phone}</a> · Имэйл: {STORE.email}
            </div>
            <div style={{ fontSize: "0.76rem", color: "#8ca69c", marginTop: 6 }}>
              Энэхүү сайт нь танилцуулга демо загвар бөгөөд бодит төлбөр тооцоо хийгдэхгүй.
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
                border: "1px solid rgba(244,239,230,0.22)",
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
                border: "1px solid rgba(244,239,230,0.22)",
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
              className="btn-emerald"
              style={{
                padding: "0.55rem 1.05rem",
                borderRadius: "999px",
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
            background: "rgba(9, 20, 17, 0.72)",
            backdropFilter: "blur(5px)",
            display: "flex",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(300px, 82vw)",
              height: "100%",
              background: "#0d211b",
              color: "#f4efe6",
              padding: "1.4rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="font-serif-editorial" style={{ letterSpacing: "0.1em" }}>CHARM BRAND</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Хаах"
                style={{ background: "transparent", border: "none", color: "#f4efe6", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>
            {[
              { href: "#about", label: "Брэндийн тухай" },
              { href: "#collections", label: "Онцлох цуглуулга" },
              { href: "#bestsellers", label: "Шилдэг борлуулалт" },
              { href: "#gifts", label: "Бэлгийн санал" },
              { href: "#catalog", label: "Бүрэн каталог" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{ padding: "0.6rem 0", borderBottom: "1px solid rgba(244,239,230,0.1)", fontSize: "0.96rem" }}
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
            background: "rgba(9, 20, 17, 0.75)",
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
              maxWidth: 760,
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
              className="btn-ghost"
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
                  padding: "0.75rem",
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
                  {activeProduct.images.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: "8px",
                        padding: 2,
                        border: `2px solid ${i === activeImgIdx ? "var(--accent)" : "var(--border)"}`,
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
                <div style={{ fontSize: "0.76rem", color: "var(--accent)", fontWeight: 700 }}>
                  {categoryName(activeProduct.categories[0]) || "Charm Brand"}
                </div>
                <h3 className="font-serif-editorial" style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.35rem", fontWeight: 400 }}>
                  {activeProduct.name}
                </h3>
                <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--accent)", marginBottom: "0.8rem" }}>
                  {formatMnt(effectivePrice(activeProduct))}
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.6 }}>
                  Тансаг бэлгийн савлагаатай. 200,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="btn-emerald"
                  style={{ padding: "0.82rem", borderRadius: "12px" }}
                >
                  Сагсанд нэмэх
                </button>
                <a
                  href={productUrl(activeProduct)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                  style={{ padding: "0.72rem", borderRadius: "12px", fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.85rem" }}
                >
                  <span>Эх дэлгүүр дээр үзэх</span>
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
            background: "rgba(9, 20, 17, 0.68)",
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
                className="btn-ghost"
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
                      <div style={{ fontSize: "0.84rem", color: "var(--accent)", fontWeight: 700 }}>
                        {formatMnt(effectivePrice(product))}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <button type="button" onClick={() => updateQty(product.id, -1)} className="btn-ghost" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}>
                        <Minus size={13} />
                      </button>
                      <span style={{ minWidth: 18, textAlign: "center", fontWeight: 600, fontSize: "0.86rem" }}>{qty}</span>
                      <button type="button" onClick={() => updateQty(product.id, 1)} className="btn-ghost" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}>
                        <Plus size={13} />
                      </button>
                      <button type="button" onClick={() => removeFromCart(product.id)} aria-label="Устгах" className="btn-ghost" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}>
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
                  <span style={{ color: "var(--accent)" }}>{formatMnt(grandTotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="btn-emerald"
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
            background: "rgba(9, 20, 17, 0.78)",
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
              <h3 className="font-serif-editorial" style={{ margin: 0, fontSize: "1.35rem", fontWeight: 400 }}>
                Демо захиалга баталгаажуулах
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="btn-ghost"
                style={{ width: 32, height: 32, borderRadius: "999px", display: "grid", placeItems: "center" }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-strong)",
                borderRadius: "10px",
                padding: "0.65rem 0.85rem",
                fontSize: "0.8rem",
                color: "var(--ink)",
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
              <span style={{ color: "var(--accent)" }}>{formatMnt(grandTotal)}</span>
            </div>

            <button type="submit" className="btn-emerald" style={{ padding: "0.85rem", borderRadius: "12px" }}>
              Демо захиалга илгээх
            </button>
          </form>
        </div>
      )}

      {/* Simulated Order Confirmation & Demo Receipt */}
      {demoReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDemoReceipt(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 85,
            background: "rgba(9, 20, 17, 0.8)",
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
              <CheckCircle2 size={42} color="var(--accent)" style={{ marginBottom: 6 }} />
              <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--bronze)", letterSpacing: "0.08em" }}>
                СИМУЛЯЦИ · БОДИТ ТӨЛБӨР БИШ
              </div>
              <h3 className="font-serif-editorial" style={{ margin: "0.3rem 0", fontSize: "1.4rem", fontWeight: 400 }}>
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
              className="btn-emerald"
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
