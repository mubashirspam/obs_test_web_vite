// ═══════════════════════════════════════════════════════════════
// Item List — Items within a category
// ═══════════════════════════════════════════════════════════════

import React, { useState, useMemo } from "react";
import type { Category, Item, ItemFormData } from "../../types/domain";
import { useItems } from "../../context/ItemContext";
import { ItemCard } from "./ItemCard";
import { ItemForm } from "./ItemForm";
import { Button, Modal, ConfirmModal } from "../common";
import "./ItemList.css";

interface ItemListProps {
  category: Category;
  onEditCategory: (category: Category) => void;
}

type FilterMode = "all" | "available" | "unavailable";

export function ItemList({ category, onEditCategory }: ItemListProps) {
  const { items, addItem, editItem, removeItem, searchTerm } = useItems();
  const [showCreate, setShowCreate] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  // Get items for this category
  const categoryItems = useMemo(
    () => items.filter((i) => i.category_id === category.id),
    [items, category.id],
  );

  // Apply search + filter
  const displayItems = useMemo(() => {
    let filtered = categoryItems;

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(term) ||
          item.origin.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term),
      );
    }

    // Availability filter
    if (filterMode === "available") {
      filtered = filtered.filter((i) => i.is_available);
    } else if (filterMode === "unavailable") {
      filtered = filtered.filter((i) => !i.is_available);
    }

    return filtered;
  }, [categoryItems, searchTerm, filterMode]);

  const handleCreateSubmit = (data: ItemFormData) => {
    addItem(data);
    setShowCreate(false);
  };

  const handleEditSubmit = (data: ItemFormData) => {
    if (editingItem) {
      editItem(editingItem.id, data);
      setEditingItem(null);
    }
  };

  const handleDelete = () => {
    if (deleteId !== null) {
      removeItem(deleteId);
      setDeleteId(null);
    }
  };

  const availableCount = categoryItems.filter((i) => i.is_available).length;
  const unavailableCount = categoryItems.length - availableCount;

  return (
    <div className="item-list">
      {/* Category banner */}
      <div
        className="item-list-banner"
        style={
          {
            "--banner-color": category.color || "#667eea",
          } as React.CSSProperties
        }
      >
        <span className="banner-icon">{category.icon || "📁"}</span>
        <div className="banner-info">
          <h2 className="banner-name">{category.name}</h2>
          {category.description && (
            <p className="banner-desc">{category.description}</p>
          )}
        </div>
        <div className="banner-actions">
          <Button
            variant="ghost"
            size="small"
            onClick={() => onEditCategory(category)}
          >
            ✏️ Edit
          </Button>
          <Button
            variant="primary"
            size="small"
            onClick={() => setShowCreate(true)}
          >
            ➕ Add Item
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="item-filter-bar">
        <button
          className={`item-filter-btn ${filterMode === "all" ? "active" : ""}`}
          onClick={() => setFilterMode("all")}
        >
          All ({categoryItems.length})
        </button>
        <button
          className={`item-filter-btn ${
            filterMode === "available" ? "active" : ""
          }`}
          onClick={() => setFilterMode("available")}
        >
          ✅ Available ({availableCount})
        </button>
        <button
          className={`item-filter-btn ${
            filterMode === "unavailable" ? "active" : ""
          }`}
          onClick={() => setFilterMode("unavailable")}
        >
          ❌ Unavailable ({unavailableCount})
        </button>
        <span className="filter-count">
          Showing {displayItems.length} of {categoryItems.length}
        </span>
      </div>

      {/* Items */}
      {displayItems.length === 0 ? (
        <div className="item-empty">
          <div className="item-empty-icon">🫙</div>
          <h3>No Items Found</h3>
          <p>
            {searchTerm || filterMode !== "all"
              ? "No items match your current filters."
              : `Add your first item to "${category.name}".`}
          </p>
          {!searchTerm && filterMode === "all" && (
            <Button variant="primary" onClick={() => setShowCreate(true)}>
              ➕ Add First Item
            </Button>
          )}
        </div>
      ) : (
        <div className="items-container">
          {displayItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={setEditingItem}
              onDelete={setDeleteId}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title={`Add Item to ${category.name}`}
        size="medium"
      >
        <ItemForm
          categoryId={category.id}
          onSubmit={handleCreateSubmit}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editingItem !== null}
        onClose={() => setEditingItem(null)}
        title="Edit Item"
        size="medium"
      >
        <ItemForm
          categoryId={category.id}
          item={editingItem}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingItem(null)}
        />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Item"
        message="Are you sure you want to delete this item? This action cannot be undone."
        confirmText="Delete"
      />
    </div>
  );
}
