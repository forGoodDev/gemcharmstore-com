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
  categories: number[];
  price: number | null;
  sale: number | null;
  availability: "available" | "sold-out" | "unknown";
  sku: string;
  images: string[];
}

export interface CatalogSnapshot {
  source: string;
  capturedAt: string;
  sourceTotal: number;
  pageCount: number;
  bestsellerIds: number[];
  categories: Category[];
  products: Product[];
}

export const catalog = catalogData as CatalogSnapshot;

export const JEWELRY_CATEGORY_ID = 163374;

export const jewelryProducts: Product[] = catalog.products.filter((p) =>
  p.categories.includes(JEWELRY_CATEGORY_ID)
);

export const bestSellingJewelry: Product[] = [483406, 589128, 589015, 592311]
  .map((id) => jewelryProducts.find((p) => p.id === id))
  .filter((p): p is Product => Boolean(p));

export const giftJewelry: Product[] = [607720, 622308, 622309, 584140]
  .map((id) => jewelryProducts.find((p) => p.id === id))
  .filter((p): p is Product => Boolean(p));

export const JEWELRY_COLLECTIONS = [
  {
    id: "rings",
    title: "Бөгж & Алтлаг Сет",
    subtitle: "10 карат алт болон нарийн хийцтэй титэм, чарм бөгжүүд",
    productIds: [483406, 589128, 548326, 489061],
    cover: "https://cdn.zochil.shop/61b50469-f506-44db-844b-16640d84e904.jpg",
  },
  {
    id: "necklaces",
    title: "Сувд & Чарм Зүүлт",
    subtitle: "Хясаат сувд болон өдөр тутмын нарийн чарм зүүлтүүд",
    productIds: [592311, 589015],
    cover: "https://cdn.zochil.shop/8d661a0e-d41c-460f-b1f1-2354f500b579.jpg",
  },
  {
    id: "gifts",
    title: "Бэлгийн Cuban Chain & Хос Бугуйвч",
    subtitle: "Хайртай хүндээ, аавдаа, хүүдээ өгөх утга учиртай бэлэг",
    productIds: [607720, 622308, 622309, 624684, 584140],
    cover: "https://cdn.zochil.shop/419bc269-6109-4e13-8f64-4821bb80945b.jpg",
  },
] as const;

export function effectivePrice(p: Product): number {
  return p.sale ?? p.price ?? 0;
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
