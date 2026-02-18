// ═══════════════════════════════════════════════════════════════
// Category List — Grid of categories + stats
// ═══════════════════════════════════════════════════════════════

import { useCategories } from "../../context/CategoryContext";
import { useItems } from "../../context/ItemContext";
import type { Category } from "../../types/domain";
import { CategoryCard } from "./CategoryCard";
import { Button } from "../common";
import "./CategoryList.css";

interface CategoryListProps {
  onSelectCategory: (id: number) => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (id: number) => void;
  onAddCategory: () => void;
}

export function CategoryList({
  onSelectCategory,
  onEditCategory,
  onDeleteCategory,
  onAddCategory,
}: CategoryListProps) {
  const { categories } = useCategories();
  const { items, getItemCountByCategory } = useItems();

  const totalItems = items.length;
  const availableItems = items.filter((i) => i.is_available).length;

  return (
    <div className="category-list">
      {/* Stats */}
      <div className="category-stats">
        <div className="stat-card">
          <span className="stat-card-icon">📦</span>
          <span className="stat-card-value">{categories.length}</span>
          <span className="stat-card-label">Categories</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">🏷️</span>
          <span className="stat-card-value">{totalItems}</span>
          <span className="stat-card-label">Total Items</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">✅</span>
          <span className="stat-card-value">{availableItems}</span>
          <span className="stat-card-label">Available</span>
        </div>
      </div>

      {/* Category grid or empty state */}
      {categories.length === 0 ? (
        <div className="category-empty">
          <div className="category-empty-icon">🌿</div>
          <h2>No Categories Yet</h2>
          <p>
            Start by creating your first category — like Fruits, Vegetables, or
            Grains — and add items to each one.
          </p>
          <Button variant="primary" onClick={onAddCategory}>
            ➕ Create First Category
          </Button>
        </div>
      ) : (
        <div className="category-grid">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              itemCount={getItemCountByCategory(cat.id)}
              onSelect={onSelectCategory}
              onEdit={onEditCategory}
              onDelete={onDeleteCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
}
