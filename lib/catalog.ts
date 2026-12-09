import catalogData from "@/data/catalog.json";

export interface Category {
  id: number;
  name: string;
  parent: number | null;
  order: number;
}

export interface Product {
  id: number;
  name: string;
  path: string;
  createdAt: string | null;
  categories: number[];
  price: number | null;
  sale: number | null;
  availability: "available" | "sold-out" | "unknown";
  sku: string;
  shortDescription: string;
  images: string[];
}

export interface CatalogSnapshot {
  source: string;
  capturedAt: string;
  sourceTotal: number;
  categories: Category[];
  products: Product[];
}

export const catalog = catalogData as CatalogSnapshot;

export const JEWELRY_CATEGORY_ID = 163374;

export const jewelryProducts: Product[] = catalog.products.filter((p) =>
  p.categories.includes(JEWELRY_CATEGORY_ID)
);

// Newest products recently added to gemcharmstore.com (sorted newest first)
export const latestArrivals: Product[] = [...catalog.products]
  .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
  .slice(0, 6);

// Curated fine jewelry bestsellers
export const bestSellingJewelry: Product[] = [483406, 589128, 589015, 489061]
  .map((id) => jewelryProducts.find((p) => p.id === id))
  .filter((p): p is Product => Boolean(p));

// Curated gift jewelry pieces (with real gift-box photography & Mongolian poem cards)
export const giftJewelry: Product[] = [607720, 622308, 622309, 584140]
  .map((id) => jewelryProducts.find((p) => p.id === id))
  .filter((p): p is Product => Boolean(p));

export const EDITORIAL_ASSETS = {
  necklacePortrait: "https://cdn.zochil.shop/6b32ebbe-904a-4fa9-a2b8-b8787d535636.png",
  handRingPortrait: "https://cdn.zochil.shop/91ec6e11-215b-45a2-a852-fd901ff32d9d.png",
  mossAgateMacro: "https://cdn.zochil.shop/7c36f9c2-134b-4988-8c7a-95732fbf59e0.png",
  crownRingMacro: "https://cdn.zochil.shop/bd788ffa-9237-439f-88f9-c68bfb2346e8.png",
  mahoganyGiftBox: "https://cdn.zochil.shop/52db3d41-7c75-457d-9e05-7b11ae0eb4a1.png",
  coupleBracelet: "https://cdn.zochil.shop/c27de9b0-6894-4249-81e0-3d9bc717ddf1.png",
} as const;

export const JEWELRY_COLLECTIONS = [
  {
    id: "rings",
    title: "Бөгж & 10K Алтлаг Сет",
    subtitle: "Байгалийн хөвд агат чулуу, титэм болон нарийн шигтгээт бөгжүүд",
    productIds: [483406, 589128, 548326, 489061],
    cover: EDITORIAL_ASSETS.handRingPortrait,
  },
  {
    id: "necklaces",
    title: "Чарм & Хясаат Сувд Зүүлт",
    subtitle: "Дөрвөн навчит хошоонгор зүүлт болон байгалийн сувдан бэлгийн сет",
    productIds: [589015, 592311],
    cover: EDITORIAL_ASSETS.necklacePortrait,
  },
  {
    id: "gifts",
    title: "Мэндчилгээт Бэлгийн Хайрцаг",
    subtitle: "Хайртдаа, аавдаа, хүүдээ зориулах модон LED хайрцагтай Cuban Chain & хос бугуйвч",
    productIds: [607720, 622308, 622309, 624684, 584140],
    cover: EDITORIAL_ASSETS.mahoganyGiftBox,
  },
] as const;

export function effectivePrice(p: Product): number {
  return p.sale ?? p.price ?? 0;
}

export function discountPercent(p: Product): number | null {
  if (!p.price || !p.sale || p.sale >= p.price) return null;
  return Math.round(((p.price - p.sale) / p.price) * 100);
}

export function formatMnt(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "Үнэ лавлах";
  return `${amount.toLocaleString("en-US")} ₮`;
}

export function productUrl(p: Product): string {
  return `${catalog.source}${p.path}`;
}

export function categoryName(id: number): string {
  return catalog.categories.find((c) => c.id === id)?.name ?? "";
}
