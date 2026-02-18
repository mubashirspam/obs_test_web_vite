// ═══════════════════════════════════════════════════════════════
// Domain Types — Category & Items CRUD App
// ═══════════════════════════════════════════════════════════════

/**
 * Represents a top-level grouping (e.g. Fruits, Vegetables).
 * Each category contains multiple items.
 */
export interface Category {
  id: number;
  name: string;
  description: string;
  icon: string; // emoji, e.g. "🍎"
  color: string; // hex color for UI theming, e.g. "#FF6B6B"
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

/**
 * Represents a single product/item within a category
 * (e.g. "Kashmir Apple" inside "Fruits").
 */
export interface Item {
  id: number;
  category_id: number; // FK → categories.id
  name: string;
  description: string;
  origin: string; // e.g. "Kashmir, India"
  season: string; // e.g. "Winter", "Summer", "Year-round"
  price_per_kg: number;
  is_available: boolean;
  image_url: string;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

// ── Form payloads (omit auto-generated fields) ──────────────

export type CategoryFormData = Omit<
  Category,
  "id" | "created_at" | "updated_at"
>;
export type ItemFormData = Omit<Item, "id" | "created_at" | "updated_at">;

// ── Constants ───────────────────────────────────────────────

export const CATEGORY_ICONS = [
  "🍎",
  "🥦",
  "🌾",
  "🥩",
  "🐟",
  "🧀",
  "🍞",
  "🥤",
  "🌶️",
  "🍇",
  "🥕",
  "🫒",
  "🥜",
  "🍯",
  "🌽",
  "🍄",
];

export const CATEGORY_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
  "#FFEAA7",
  "#DDA0DD",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E9",
  "#F0B27A",
  "#82E0AA",
];

export const SEASONS = [
  "Year-round",
  "Spring",
  "Summer",
  "Monsoon",
  "Autumn",
  "Winter",
];

// ── Table names (single source of truth) ────────────────────

export const TABLE_CATEGORIES = "categories";
export const TABLE_ITEMS = "items";
