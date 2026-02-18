// ═══════════════════════════════════════════════════════════════
// Item Service — Business logic layer for items
// ═══════════════════════════════════════════════════════════════

import {
  insertRecord,
  readAllRecords,
  updateRecordById,
  deleteRecordById,
  readRecords,
} from "../db/dynamicCrud";
import type { Item, ItemFormData } from "../types/domain";
import { TABLE_ITEMS } from "../types/domain";

/**
 * Create a new item with auto-generated timestamps.
 */
export function createItem(data: ItemFormData): Item {
  const now = new Date().toISOString();
  const id = Date.now();

  const record: Item = {
    id,
    ...data,
    created_at: now,
    updated_at: now,
  };

  insertRecord(TABLE_ITEMS, record as unknown as Record<string, unknown>);
  return record;
}

/**
 * Update an existing item by ID.
 */
export function updateItem(id: number, data: Partial<ItemFormData>): void {
  const values = {
    ...data,
    updated_at: new Date().toISOString(),
  };
  updateRecordById(TABLE_ITEMS, id, values);
}

/**
 * Delete a single item by ID.
 */
export function deleteItem(id: number): void {
  deleteRecordById(TABLE_ITEMS, id);
}

/**
 * Fetch all items for a specific category.
 */
export function fetchItemsByCategory(categoryId: number): void {
  readRecords(TABLE_ITEMS, "category_id = ?", [categoryId]);
}

/**
 * Fetch all items from the database.
 */
export function fetchAllItems(): void {
  readAllRecords(TABLE_ITEMS);
}

/**
 * Search items by name (native-side query).
 */
export function searchItems(query: string): void {
  readRecords(TABLE_ITEMS, "name LIKE ?", [`%${query}%`]);
}
