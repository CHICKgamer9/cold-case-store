export type ProductFormatKey = "digital" | "physical";

export type DifficultyLevel = "Rookie" | "Detective" | "Cold Case Specialist";

export interface ProductFormatOption {
  enabled: boolean;
  /** Price in AUD cents (e.g. 2900 = A$29.00). 0 displays as A$00.00 placeholder. */
  priceCents: number;
  label: string;
  subtitle: string;
  inclusions: string[];
}

export interface ProductImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface StorageFileRef {
  name: string;
  description?: string;
  /** Path inside private Firebase Storage bucket, e.g. "digital/case-001/dossier.pdf" */
  storagePath: string;
}

export interface Product {
  id: string;
  slug: string;
  caseCode: string;
  title: string;
  subtitle: string;
  description: string;
  synopsis: string;
  difficulty: DifficultyLevel;
  /** 1 to 5 */
  difficultyRating: number;
  /** e.g. "60–120 min" */
  playTime: string;
  /** e.g. "1–2 players" */
  playerCount: string;
  images: ProductImage[];
  formats: {
    digital: ProductFormatOption;
    physical: ProductFormatOption;
  };
  physicalStock: number;
  digitalFilePaths: StorageFileRef[];
  bonusCluePaths: StorageFileRef[];
  active: boolean;
  featured?: boolean;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  caseCode: string;
  title: string;
  format: ProductFormatKey;
  quantity: number;
  /** Snapshot for UI display only — ALWAYS re-read from server during checkout */
  priceCents: number;
  image: string;
}

export interface OrderItem {
  productId: string;
  slug: string;
  caseCode: string;
  title: string;
  format: ProductFormatKey;
  quantity: number;
  unitPriceCents: number;
}

export interface ShippingAddress {
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export type OrderStatus = "paid" | "shipped" | "fulfilled";

export interface Order {
  id: string;
  orderCode: string;
  stripeSessionId: string;
  stripePaymentIntentId?: string;
  customerEmail: string;
  customerName?: string;
  items: OrderItem[];
  hasDigital: boolean;
  hasPhysical: boolean;
  currency: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  shippingMethod?: string;
  shippingAddress?: ShippingAddress;
  status: OrderStatus;
  trackingNumber?: string;
  shippedAt?: string;
  downloadTokenIds: string[];
  createdAt: string;
}

export interface DownloadToken {
  token: string;
  orderId: string;
  orderCode: string;
  productId: string;
  productTitle: string;
  fileName: string;
  storagePath: string;
  maxDownloads: number;
  downloadCount: number;
  expiresAt: string;
  createdAt: string;
}
