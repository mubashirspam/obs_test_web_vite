// ═══════════════════════════════════════════════════════════════
// Category Context — State management for categories
// ═══════════════════════════════════════════════════════════════

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { Category, CategoryFormData } from "../types/domain";
import { TABLE_CATEGORIES } from "../types/domain";
import * as categoryService from "../services/categoryService";
import { addNativeListener, type NativeResponse } from "../db/commands";

// ── Context interface ───────────────────────────────────────
interface CategoryContextValue {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  // CRUD
  addCategory: (data: CategoryFormData) => void;
  editCategory: (id: number, data: Partial<CategoryFormData>) => void;
  removeCategory: (id: number) => void;
  refreshCategories: () => void;
  // Lookup
  getCategoryById: (id: number) => Category | undefined;
  // Item counts (set externally by ItemContext)
  itemCounts: Record<number, number>;
  setItemCount: (categoryId: number, count: number) => void;
}

const CategoryContext = createContext<CategoryContextValue | null>(null);

// ── Provider ────────────────────────────────────────────────
export function CategoryProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [itemCounts, setItemCounts] = useState<Record<number, number>>({});

  // ── Listen for native responses ───────────────────────────
  useEffect(() => {
    const unsubscribe = addNativeListener((response: NativeResponse) => {
      // Check if this response is for the categories table
      const payload = response as any;
      const table = payload?.payload?.table;

      if (
        table === TABLE_CATEGORIES &&
        response.success &&
        response.data &&
        Array.isArray(response.data)
      ) {
        setCategories(response.data as Category[]);
        setIsLoading(false);
        setError(null);
      }

      if (table === TABLE_CATEGORIES && !response.success && response.error) {
        setError(response.error);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // ── Fetch all categories ──────────────────────────────────
  const refreshCategories = useCallback(() => {
    setIsLoading(true);
    setError(null);
    categoryService.fetchAllCategories();

    // Timeout fallback for web-only mode
    setTimeout(() => setIsLoading(false), 2000);
  }, []);

  // ── Load on mount ─────────────────────────────────────────
  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  // ── Add category (optimistic) ─────────────────────────────
  const addCategory = useCallback((data: CategoryFormData) => {
    const newCategory = categoryService.createCategory(data);
    setCategories((prev) => [...prev, newCategory]);
  }, []);

  // ── Edit category (optimistic) ────────────────────────────
  const editCategory = useCallback(
    (id: number, data: Partial<CategoryFormData>) => {
      categoryService.updateCategory(id, data);
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, ...data, updated_at: new Date().toISOString() }
            : c,
        ),
      );
    },
    [],
  );

  // ── Remove category (optimistic) ──────────────────────────
  const removeCategory = useCallback((id: number) => {
    categoryService.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // ── Lookup ────────────────────────────────────────────────
  const getCategoryById = useCallback(
    (id: number) => categories.find((c) => c.id === id),
    [categories],
  );

  // ── Item count helper ─────────────────────────────────────
  const setItemCount = useCallback((categoryId: number, count: number) => {
    setItemCounts((prev) => ({ ...prev, [categoryId]: count }));
  }, []);

  const value: CategoryContextValue = {
    categories,
    isLoading,
    error,
    addCategory,
    editCategory,
    removeCategory,
    refreshCategories,
    getCategoryById,
    itemCounts,
    setItemCount,
  };

  return (
    <CategoryContext.Provider value={value}>
      {children}
    </CategoryContext.Provider>
  );
}

// ── Hook ────────────────────────────────────────────────────
export function useCategories() {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error("useCategories must be used within a CategoryProvider");
  }
  return context;
}
