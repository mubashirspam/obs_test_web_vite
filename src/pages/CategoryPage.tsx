// ═══════════════════════════════════════════════════════════════
// Category Page — Category detail + items list
// ═══════════════════════════════════════════════════════════════

import type { Category } from "../types/domain";
import { useCategories } from "../context/CategoryContext";
import { ItemList } from "../components/item";

interface CategoryPageProps {
  categoryId: number;
  onEditCategory: (category: Category) => void;
}

export function CategoryPage({
  categoryId,
  onEditCategory,
}: CategoryPageProps) {
  const { getCategoryById } = useCategories();
  const category = getCategoryById(categoryId);

  if (!category) {
    return (
      <div style={{ padding: "3rem", textAlign: "center" }}>
        <h2>Category Not Found</h2>
        <p style={{ color: "#a0a0a0" }}>This category may have been deleted.</p>
      </div>
    );
  }

  return <ItemList category={category} onEditCategory={onEditCategory} />;
}
