// ═══════════════════════════════════════════════════════════════
// Category Form — Create / Edit category
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect } from "react";
import type { Category, CategoryFormData } from "../../types/domain";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "../../types/domain";
import { Button } from "../common";
import "./CategoryForm.css";

interface CategoryFormProps {
  category?: Category | null;
  onSubmit: (data: CategoryFormData) => void;
  onCancel: () => void;
}

export function CategoryForm({
  category,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const isEditing = !!category;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("🍎");
  const [color, setColor] = useState("#FF6B6B");

  // Populate form when editing
  useEffect(() => {
    if (category) {
      setName(category.name);
      setDescription(category.description || "");
      setIcon(category.icon || "🍎");
      setColor(category.color || "#FF6B6B");
    } else {
      setName("");
      setDescription("");
      setIcon("🍎");
      setColor("#FF6B6B");
    }
  }, [category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      icon,
      color,
    });
  };

  return (
    <form className="category-form" onSubmit={handleSubmit}>
      {/* Live Preview */}
      <div className="category-form-preview">
        <span
          className="preview-color-bar"
          style={{ backgroundColor: color }}
        />
        <span className="preview-icon">{icon}</span>
        <div className="preview-info">
          <div className="preview-name">{name || "Category Name"}</div>
          <div className="preview-desc">
            {description || "Description preview"}
          </div>
        </div>
      </div>

      {/* Name */}
      <div className="category-form-field">
        <label className="category-form-label">Name *</label>
        <input
          className="category-form-input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Fruits, Vegetables..."
          autoFocus
          required
        />
      </div>

      {/* Description */}
      <div className="category-form-field">
        <label className="category-form-label">Description</label>
        <textarea
          className="category-form-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this category..."
          rows={3}
        />
      </div>

      {/* Icon Picker */}
      <div className="category-form-field">
        <label className="category-form-label">Icon</label>
        <div className="icon-picker">
          {CATEGORY_ICONS.map((ico) => (
            <button
              key={ico}
              type="button"
              className={`icon-option ${ico === icon ? "selected" : ""}`}
              onClick={() => setIcon(ico)}
            >
              {ico}
            </button>
          ))}
        </div>
      </div>

      {/* Color Picker */}
      <div className="category-form-field">
        <label className="category-form-label">Theme Color</label>
        <div className="color-picker">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`color-option ${c === color ? "selected" : ""}`}
              style={{ backgroundColor: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="category-form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!name.trim()}>
          {isEditing ? "Update Category" : "Create Category"}
        </Button>
      </div>
    </form>
  );
}
