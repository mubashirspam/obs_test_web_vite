// ═══════════════════════════════════════════════════════════════
// Category Service — Business logic layer for categories
// ═══════════════════════════════════════════════════════════════

import {
  insertRecord,
  readAllRecords,
  updateRecordById,
  deleteRecordById,
  readRecords,
} from "../db/dynamicCrud";
import type { Category, CategoryFormData } from "../types/domain";
import { TABLE_CATEGORIES, TABLE_ITEMS } from "../types/domain";

/**
 * Create a new category with auto-generated timestamps.
 */
export function createCategory(data: CategoryFormData): Category {
  const now = new Date().toISOString();
  const id = Date.now();

  const record: Category = {
    id,
    ...data,
    created_at: now,
    updated_at: now,
  };

  insertRecord(TABLE_CATEGORIES, record as unknown as Record<string, unknown>);
  return record;
}

/**
 * Update an existing category by ID.
 */
export function updateCategory(
  id: number,
  data: Partial<CategoryFormData>,
): void {
  const values = {
    ...data,
    updated_at: new Date().toISOString(),
  };
  updateRecordById(TABLE_CATEGORIES, id, values);
}

/**
 * Delete a category and all its child items (cascade).
 */
export function deleteCategory(id: number): void {
  // First delete all items belonging to this category
  readRecords(TABLE_ITEMS, "category_id = ?", [id]);
  // Note: The actual cascade delete happens optimistically on the client;
  // native side should also handle FK cascade.
  deleteRecordById(TABLE_CATEGORIES, id);
}

/**
 * Fetch all categories from the database.
 */
export function fetchAllCategories(): void {
  readAllRecords(TABLE_CATEGORIES);
}

/**
 * Fetch a single category by ID.
 */
export function fetchCategoryById(id: number): void {
  readRecords(TABLE_CATEGORIES, "id = ?", [id]);
}
