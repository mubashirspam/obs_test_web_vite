// ═══════════════════════════════════════════════════════════════
// Dashboard Page — Overview with category grid
// ═══════════════════════════════════════════════════════════════

import type { Category } from "../types/domain";
import { CategoryList } from "../components/category";

interface DashboardProps {
  onSelectCategory: (id: number) => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (id: number) => void;
  onAddCategory: () => void;
}

export function Dashboard({
  onSelectCategory,
  onEditCategory,
  onDeleteCategory,
  onAddCategory,
}: DashboardProps) {
  return (
    <CategoryList
      onSelectCategory={onSelectCategory}
      onEditCategory={onEditCategory}
      onDeleteCategory={onDeleteCategory}
      onAddCategory={onAddCategory}
    />
  );
}
