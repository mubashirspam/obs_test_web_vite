// ═══════════════════════════════════════════════════════════════
// Item Context — State management for items
// ═══════════════════════════════════════════════════════════════

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { Item, ItemFormData } from "../types/domain";
import { TABLE_ITEMS } from "../types/domain";
import * as itemService from "../services/itemService";
import { addNativeListener, type NativeResponse } from "../db/commands";

// ── Context interface ───────────────────────────────────────
interface ItemContextValue {
  items: Item[];
  isLoading: boolean;
  error: string | null;
  // CRUD
  addItem: (data: ItemFormData) => void;
  editItem: (id: number, data: Partial<ItemFormData>) => void;
  removeItem: (id: number) => void;
  refreshItems: () => void;
  refreshItemsByCategory: (categoryId: number) => void;
  // Filtering
  getItemsByCategory: (categoryId: number) => Item[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filteredItems: (categoryId: number) => Item[];
  // Lookup
  getItemById: (id: number) => Item | undefined;
  getItemCountByCategory: (categoryId: number) => number;
}

const ItemContext = createContext<ItemContextValue | null>(null);

// ── Provider ────────────────────────────────────────────────
export function ItemProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // ── Listen for native responses ───────────────────────────
  useEffect(() => {
    const unsubscribe = addNativeListener((response: NativeResponse) => {
      const payload = response as any;
      const table = payload?.payload?.table;

      if (
        table === TABLE_ITEMS &&
        response.success &&
        response.data &&
        Array.isArray(response.data)
      ) {
        const newItems = response.data as Item[];
        // Merge: replace items of the same category if category-specific fetch
        const categoryId = payload?.payload?.args?.[0];
        if (categoryId) {
          setItems((prev) => {
            const other = prev.filter(
              (i) => i.category_id !== Number(categoryId),
            );
            return [...other, ...newItems];
          });
        } else {
          setItems(newItems);
        }
        setIsLoading(false);
        setError(null);
      }

      if (table === TABLE_ITEMS && !response.success && response.error) {
        setError(response.error);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // ── Fetch all items ───────────────────────────────────────
  const refreshItems = useCallback(() => {
    setIsLoading(true);
    setError(null);
    itemService.fetchAllItems();
    setTimeout(() => setIsLoading(false), 2000);
  }, []);

  // ── Fetch items by category ───────────────────────────────
  const refreshItemsByCategory = useCallback((categoryId: number) => {
    setIsLoading(true);
    setError(null);
    itemService.fetchItemsByCategory(categoryId);
    setTimeout(() => setIsLoading(false), 2000);
  }, []);

  // ── Load on mount ─────────────────────────────────────────
  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  // ── Add item (optimistic) ─────────────────────────────────
  const addItem = useCallback((data: ItemFormData) => {
    const newItem = itemService.createItem(data);
    setItems((prev) => [...prev, newItem]);
  }, []);

  // ── Edit item (optimistic) ────────────────────────────────
  const editItem = useCallback((id: number, data: Partial<ItemFormData>) => {
    itemService.updateItem(id, data);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...data, updated_at: new Date().toISOString() }
          : item,
      ),
    );
  }, []);

  // ── Remove item (optimistic) ──────────────────────────────
  const removeItem = useCallback((id: number) => {
    itemService.deleteItem(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // ── Filtering ─────────────────────────────────────────────
  const getItemsByCategory = useCallback(
    (categoryId: number) =>
      items.filter((item) => item.category_id === categoryId),
    [items],
  );

  const filteredItems = useCallback(
    (categoryId: number) => {
      const catItems = items.filter((item) => item.category_id === categoryId);
      if (!searchTerm.trim()) return catItems;
      const term = searchTerm.toLowerCase();
      return catItems.filter(
        (item) =>
          item.name.toLowerCase().includes(term) ||
          item.origin.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term) ||
          item.season.toLowerCase().includes(term),
      );
    },
    [items, searchTerm],
  );

  // ── Lookup ────────────────────────────────────────────────
  const getItemById = useCallback(
    (id: number) => items.find((item) => item.id === id),
    [items],
  );

  const getItemCountByCategory = useCallback(
    (categoryId: number) =>
      items.filter((item) => item.category_id === categoryId).length,
    [items],
  );

  const value: ItemContextValue = {
    items,
    isLoading,
    error,
    addItem,
    editItem,
    removeItem,
    refreshItems,
    refreshItemsByCategory,
    getItemsByCategory,
    searchTerm,
    setSearchTerm,
    filteredItems,
    getItemById,
    getItemCountByCategory,
  };

  return <ItemContext.Provider value={value}>{children}</ItemContext.Provider>;
}

// ── Hook ────────────────────────────────────────────────────
export function useItems() {
  const context = useContext(ItemContext);
  if (!context) {
    throw new Error("useItems must be used within an ItemProvider");
  }
  return context;
}
