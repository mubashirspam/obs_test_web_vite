// ═══════════════════════════════════════════════════════════════
// Category Card — Single category display
// ═══════════════════════════════════════════════════════════════

import React from "react";
import type { Category } from "../../types/domain";
import "./CategoryCard.css";

interface CategoryCardProps {
  category: Category;
  itemCount: number;
  onSelect: (id: number) => void;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => void;
}

export function CategoryCard({
  category,
  itemCount,
  onSelect,
  onEdit,
  onDelete,
}: CategoryCardProps) {
  return (
    <div
      className="category-card"
      style={
        {
          "--card-color": category.color || "#667eea",
          "--card-glow": `${category.color || "#667eea"}25`,
        } as React.CSSProperties
      }
      onClick={() => onSelect(category.id)}
    >
      <div className="category-card-header">
        <span className="category-card-icon">{category.icon || "📁"}</span>
        <div className="category-card-actions">
          <button
            className="category-card-btn"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category);
            }}
            title="Edit category"
          >
            ✏️
          </button>
          <button
            className="category-card-btn delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category.id);
            }}
            title="Delete category"
          >
            🗑️
          </button>
        </div>
      </div>

      <h3 className="category-card-name">{category.name}</h3>
      <p className="category-card-desc">
        {category.description || "No description"}
      </p>

      <div className="category-card-footer">
        <div className="category-card-count">
          <span className="count-number">{itemCount}</span>
          <span>{itemCount === 1 ? "item" : "items"}</span>
        </div>
        <span className="category-card-arrow">→</span>
      </div>
    </div>
  );
}
