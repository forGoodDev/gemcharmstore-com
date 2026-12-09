"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Gem,
  Globe,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Truck,
  X,
} from "lucide-react";
import {
  catalog,
  categoryName,
  effectivePrice,
  featuredJewelry,
  formatMnt,
  productUrl,
  type Product,
} from "@/lib/catalog";
import { STORE } from "@/lib/store";

interface CartItem {
  product: Product;
  qty: number;
}

export default function Storefront() {
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [heroIdx, setHeroIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [selectedCat, setSelectedCat] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "day" || attr === "night") setTheme(attr);
      try {
        const raw = localStorage.getItem("charm-cart");
        if (raw) {
          const parsed = JSON.parse(raw) as { id: number; qty: number }[];
          const restored = parsed
            .map((item) => {
              const product = catalog.products.find((p) => p.id === item.id);
              return product ? { product, qty: Math.max(1, item.qty) } : null;
            })
            .filter((x): x is CartItem => Boolean(x));
          setCart(restored);
        }
      } catch {
        // ignore
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "charm-cart",
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  const toggleTheme = () => {
    const next = theme === "day" ? "night" : "day";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("charm-theme", next);
    } catch {
      // ignore
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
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

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setActiveImgIdx(0);
  };

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 10, ry: x * 12 });
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = catalog.products.filter((p) => {
      if (selectedCat !== "all" && !p.categories.includes(selectedCat)) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    }
    return list;
  }, [selectedCat, search, sortBy]);

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + effectivePrice(i.product) * i.qty, 0);
  const deliveryFee =
    subtotal === 0
      ? 0
      : subtotal >= STORE.freeDeliveryThreshold
      ? 0
      : STORE.deliveryFee;
  const grandTotal = subtotal + deliveryFee;

  const heroItem = featuredJewelry[heroIdx] ?? catalog.products[0];

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(18px)",
          background: "var(--glass)",
          color: "#faf3e8",
          borderBottom: "1px solid rgba(229, 184, 96, 0.24)",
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
          <a href="#top" style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <img
              src={STORE.logo}
              alt={STORE.name}
              width={38}
              height={38}
              style={{
                borderRadius: "10px",
                objectFit: "cover",
                border: "1px solid rgba(229, 184, 96, 0.45)",
              }}
            />
            <div>
              <div style={{ fontWeight: 700, letterSpacing: "0.14em", fontSize: "0.98rem" }}>
                {STORE.shortName}
              </div>
              <div style={{ fontSize: "0.68rem", color: "#d6c3a5", letterSpacing: "0.06em" }}>
                FINE JEWELRY &amp; GEMS
              </div>
            </div>
          </a>

          <nav aria-label="Үндсэн цэс" className="desktop-nav" style={{ fontSize: "0.88rem", fontWeight: 500 }}>
            <a href="#catalog">Цуглуулга ({catalog.products.length})</a>
            <a href="#delivery">Хүргэлт</a>
            <a href="#contact">Холбоо барих</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "day" ? "Шөнийн горим" : "Өдрийн горим"}
              style={{
                padding: "0.48rem 0.7rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                fontSize: "0.8rem",
                background: "rgba(229, 184, 96, 0.12)",
                border: "1px solid rgba(229, 184, 96, 0.3)",
                color: "#faf3e8",
                cursor: "pointer",
              }}
            >
              {theme === "day" ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === "day" ? "Шөнө" : "Өдөр"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-gold"
              style={{
                padding: "0.5rem 0.95rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                fontSize: "0.84rem",
              }}
            >
              <ShoppingBag size={15} />
              <span>Сагс</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: "rgba(22, 16, 8, 0.2)",
                    padding: "0.05rem 0.44rem",
                    borderRadius: "999px",
                    fontSize: "0.76rem",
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
        {/* Sparkling Luxury Jewelry Hero */}
        <section className="jewelry-hero">
          {/* Twinkling diamond stars */}
          <span className="sparkle s1" aria-hidden="true" />
          <span className="sparkle s2" aria-hidden="true" />
          <span className="sparkle s3" aria-hidden="true" />
          <span className="sparkle s4" aria-hidden="true" />
          <span className="sparkle s5" aria-hidden="true" />

          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              padding: "2.8rem 1.15rem 3.2rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(295px, 1fr))",
              gap: "2.2rem",
              alignItems: "center",
              position: "relative",
              zIndex: 2,
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.36rem 0.85rem",
                  borderRadius: "999px",
                  background: "rgba(229, 184, 96, 0.14)",
                  border: "1px solid rgba(229, 184, 96, 0.42)",
                  color: "#f5d58c",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  marginBottom: "1rem",
                }}
              >
                <Gem size={14} />
                <span>Charm Brand · Haute Jewelry</span>
              </div>

              <h1
                style={{
                  fontSize: "clamp(2.1rem, 4.8vw, 3.65rem)",
                  lineHeight: 1.08,
                  letterSpacing: "-0.02em",
                  margin: "0 0 1rem",
                  fontWeight: 700,
                }}
              >
                Гялалзах мөч бүрийн{" "}
                <span className="gold-shimmer-text">тансаг гоёл</span>
              </h1>

              <p
                style={{
                  fontSize: "0.98rem",
                  lineHeight: 1.68,
                  color: "#d6c3a5",
                  maxWidth: 500,
                  margin: "0 0 1.65rem",
                }}
              >
                Нарийн ур хийцтэй үнэт эдлэл, гоёл чимэглэл болон онцгой бэлгийн сонголт.
                200,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.6rem" }}>
                <a
                  href="#catalog"
                  className="btn-gold"
                  style={{
                    padding: "0.85rem 1.55rem",
                    borderRadius: "999px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    fontSize: "0.92rem",
                  }}
                >
                  <span>Цуглуулга үзэх</span>
                  <ArrowRight size={16} />
                </a>
                <a
                  href={STORE.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: "0.85rem 1.35rem",
                    borderRadius: "999px",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(229, 184, 96, 0.35)",
                    color: "#faf3e8",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                  }}
                >
                  <Sparkles size={15} color="#f5d58c" />
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            {/* 3D Velvet Jewelry Showcase */}
            {heroItem && (
              <div
                className="jewel-stage-wrap"
                onMouseMove={handleStageMove}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              >
                <div
                  className="jewel-stage"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    background: "rgba(24, 19, 14, 0.88)",
                    border: "1px solid rgba(229, 184, 96, 0.42)",
                    borderRadius: "24px",
                    padding: "1.35rem",
                    boxShadow: "0 28px 64px -20px rgba(0, 0, 0, 0.78)",
                  }}
                >
                  <div
                    onClick={() => openModal(heroItem)}
                    style={{
                      aspectRatio: "4 / 3",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0.65rem",
                      cursor: "pointer",
                      background: "radial-gradient(circle, rgba(229,184,96,0.14) 0%, transparent 70%)",
                      borderRadius: "16px",
                    }}
                  >
                    {heroItem.images[0] && (
                      <img
                        src={heroItem.images[0]}
                        alt={heroItem.name}
                        className="jewel-float"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                          borderRadius: "12px",
                          filter: "drop-shadow(0 18px 24px rgba(0, 0, 0, 0.55))",
                        }}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-end",
                      gap: "0.75rem",
                      marginTop: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.74rem", color: "#d6c3a5" }}>
                        {categoryName(heroItem.categories[0]) || "Charm Signature"}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "1.04rem", marginTop: 2 }}>
                        {heroItem.name}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "1.18rem", color: "#f5d58c", marginTop: 2 }}>
                        {formatMnt(effectivePrice(heroItem))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(heroItem)}
                      className="btn-gold"
                      style={{
                        padding: "0.6rem 1.1rem",
                        borderRadius: "999px",
                        fontSize: "0.84rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Plus size={15} />
                      <span>Сагсанд</span>
                    </button>
                  </div>

                  {featuredJewelry.length > 1 && (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${featuredJewelry.length}, minmax(0, 1fr))`,
                        gap: "0.5rem",
                        marginTop: "1rem",
                      }}
                    >
                      {featuredJewelry.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Онцлох ${idx + 1}: ${item.name}`}
                          style={{
                            aspectRatio: "4 / 3",
                            borderRadius: "10px",
                            padding: "0.25rem",
                            background: "rgba(255, 255, 255, 0.05)",
                            border: `2px solid ${idx === heroIdx ? "#e5b860" : "rgba(229, 184, 96, 0.2)"}`,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {item.images[0] && (
                            <img
                              src={item.images[0]}
                              alt={item.name}
                              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Gold Marquee */}
        <div
          style={{
            borderBottom: "1px solid var(--border)",
            background: "var(--surface)",
            padding: "0.8rem 0",
            overflow: "hidden",
          }}
        >
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "2.5rem",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: "var(--ink-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                <span>✦ CHARM BRAND · FINE JEWELRY</span>
                <span>✦ 200,000 ₮+ ЗАХИАЛГАД ХҮРГЭЛТ ҮНЭГҮЙ</span>
                <span>✦ ЭЛЕГАНТ БЭЛГИЙН САВЛАГАА</span>
                <span>✦ QPAY ШУУРХАЙ ТӨЛБӨР</span>
              </div>
            ))}
          </div>
        </div>

        {/* Full Catalog */}
        <section
          id="catalog"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "2.8rem 1.15rem" }}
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
              <div style={{ fontSize: "0.76rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.08em" }}>
                ЦУГЛУУЛГА
              </div>
              <h2 style={{ margin: "0.2rem 0 0", fontSize: "clamp(1.5rem, 2.5vw, 2.1rem)" }}>
                Charm Brand Каталог ({filteredProducts.length})
              </h2>
            </div>

            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setSelectedCat("all")}
                className={selectedCat === "all" ? "btn-gold" : "btn-ghost"}
                style={{ padding: "0.45rem 0.9rem", borderRadius: "999px", fontSize: "0.82rem", fontWeight: 600 }}
              >
                Бүгд
              </button>
              {catalog.categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCat(c.id)}
                  className={selectedCat === c.id ? "btn-gold" : "btn-ghost"}
                  style={{ padding: "0.45rem 0.9rem", borderRadius: "999px", fontSize: "0.82rem", fontWeight: 600 }}
                >
                  {c.name}
                </button>
              ))}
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
                placeholder="Бүтээгдэхүүн хайх..."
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
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: "1rem",
            }}
          >
            {filteredProducts.map((p) => (
              <article
                key={p.id}
                className="product-card"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "18px",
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
                    borderRadius: "12px",
                    overflow: "hidden",
                    cursor: "pointer",
                    padding: "0.55rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {p.images[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      loading="lazy"
                      style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                    />
                  ) : (
                    <span style={{ color: "var(--ink-muted)", fontSize: "0.8rem" }}>Зураггүй</span>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <h3
                    onClick={() => openModal(p)}
                    style={{ margin: "0 0 0.35rem", fontSize: "0.94rem", lineHeight: 1.35, cursor: "pointer" }}
                  >
                    {p.name}
                  </h3>
                  <div style={{ fontWeight: 700, color: "var(--gold)", fontSize: "1.02rem" }}>
                    {formatMnt(effectivePrice(p))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.45rem" }}>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-gold"
                    style={{ flex: 1, padding: "0.55rem", borderRadius: "10px", fontSize: "0.82rem" }}
                  >
                    Сагсанд
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal(p)}
                    className="btn-ghost"
                    style={{ padding: "0.55rem 0.75rem", borderRadius: "10px", fontSize: "0.82rem" }}
                  >
                    Үзэх
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Delivery & Contact */}
        <section
          id="delivery"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "1rem 1.15rem 3.5rem" }}
        >
          <div
            id="contact"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "20px",
              padding: "1.8rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.4rem",
            }}
          >
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", color: "var(--gold)", fontWeight: 700, fontSize: "0.8rem" }}>
                <Truck size={16} />
                <span>ХҮРГЭЛТ БА ХОЛБОО БАРИХ</span>
              </div>
              <h2 style={{ margin: "0.3rem 0 0.5rem", fontSize: "1.5rem" }}>{STORE.name}</h2>
              <div style={{ fontSize: "0.9rem", color: "var(--ink-muted)" }}>
                Хүргэлтийн төлбөр: <strong style={{ color: "var(--ink)" }}>6,000 ₮</strong> · 200,000 ₮-өөс дээш үнэгүй
              </div>
              <div style={{ fontSize: "0.88rem", color: "var(--ink-muted)", marginTop: 4 }}>
                Утас: <a href={STORE.phoneHref}>{STORE.phone}</a> · Имэйл: {STORE.email}
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
              <a
                href={STORE.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
                style={{ padding: "0.6rem 1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}
              >
                <Globe size={15} />
                <span>Facebook</span>
              </a>
              <a
                href={STORE.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
                style={{ padding: "0.6rem 1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}
              >
                <Globe size={15} />
                <span>Instagram</span>
              </a>
              <a
                href={STORE.phoneHref}
                className="btn-gold"
                style={{ padding: "0.6rem 1.1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}
              >
                <Phone size={15} />
                <span>{STORE.phone}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quick-View Modal */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveProduct(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(10, 8, 6, 0.75)",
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
              maxWidth: 740,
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
                        overflow: "hidden",
                        padding: 2,
                        border: `2px solid ${i === activeImgIdx ? "var(--gold)" : "var(--border)"}`,
                        cursor: "pointer",
                        background: "var(--bg-elevated)",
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
                <div style={{ fontSize: "0.76rem", color: "var(--gold)", fontWeight: 700 }}>
                  {categoryName(activeProduct.categories[0]) || "Charm Brand"}
                </div>
                <h3 style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.28rem" }}>{activeProduct.name}</h3>
                <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--gold)" }}>
                  {formatMnt(effectivePrice(activeProduct))}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="btn-gold"
                  style={{ padding: "0.82rem", borderRadius: "12px" }}
                >
                  Сагсанд нэмэх
                </button>
                <a
                  href={productUrl(activeProduct)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                  style={{ padding: "0.72rem", borderRadius: "12px", fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.86rem" }}
                >
                  <span>Албан ёсны хуудсаар захиалах</span>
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
            background: "rgba(10, 8, 6, 0.65)",
            backdropFilter: "blur(5px)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(420px, 100vw)",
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
                  Сагс хоосон байна.
                </div>
              ) : (
                cart.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      gap: "0.75rem",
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
                      <div style={{ fontSize: "0.84rem", color: "var(--gold)", fontWeight: 700 }}>
                        {formatMnt(effectivePrice(product))}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <button type="button" onClick={() => updateQty(product.id, -1)} className="btn-ghost" style={{ width: 28, height: 28, borderRadius: "8px", display: "grid", placeItems: "center" }}>
                        <Minus size={14} />
                      </button>
                      <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>{qty}</span>
                      <button type="button" onClick={() => updateQty(product.id, 1)} className="btn-ghost" style={{ width: 28, height: 28, borderRadius: "8px", display: "grid", placeItems: "center" }}>
                        <Plus size={14} />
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
                  <span style={{ color: "var(--gold)" }}>{formatMnt(grandTotal)}</span>
                </div>
                <a
                  href={STORE.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold"
                  style={{ padding: "0.82rem", borderRadius: "12px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.45rem", marginTop: 4 }}
                >
                  <span>Албан ёсны дэлгүүрт захиалах</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            )}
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
            zIndex: 80,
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
