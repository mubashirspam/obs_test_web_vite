// ═══════════════════════════════════════════════════════════════
// Item Form — Create / Edit item
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect } from "react";
import type { Item, ItemFormData } from "../../types/domain";
import { SEASONS } from "../../types/domain";
import { Button } from "../common";
import "./ItemForm.css";

interface ItemFormProps {
  categoryId: number;
  item?: Item | null;
  onSubmit: (data: ItemFormData) => void;
  onCancel: () => void;
}

export function ItemForm({
  categoryId,
  item,
  onSubmit,
  onCancel,
}: ItemFormProps) {
  const isEditing = !!item;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [origin, setOrigin] = useState("");
  const [season, setSeason] = useState("Year-round");
  const [pricePerKg, setPricePerKg] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState("");

  // Populate form when editing
  useEffect(() => {
    if (item) {
      setName(item.name);
      setDescription(item.description || "");
      setOrigin(item.origin || "");
      setSeason(item.season || "Year-round");
      setPricePerKg(String(item.price_per_kg || ""));
      setIsAvailable(item.is_available);
      setImageUrl(item.image_url || "");
    } else {
      setName("");
      setDescription("");
      setOrigin("");
      setSeason("Year-round");
      setPricePerKg("");
      setIsAvailable(true);
      setImageUrl("");
    }
  }, [item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      category_id: categoryId,
      name: name.trim(),
      description: description.trim(),
      origin: origin.trim(),
      season,
      price_per_kg: parseFloat(pricePerKg) || 0,
      is_available: isAvailable,
      image_url: imageUrl.trim(),
    });
  };

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <div className="item-form-grid">
        {/* Name */}
        <div className="item-form-field full-width">
          <label className="item-form-label">Name *</label>
          <input
            className="item-form-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Kashmir Apple, Alphonso Mango..."
            autoFocus
            required
          />
        </div>

        {/* Description */}
        <div className="item-form-field full-width">
          <label className="item-form-label">Description</label>
          <textarea
            className="item-form-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this item..."
            rows={3}
          />
        </div>

        {/* Origin */}
        <div className="item-form-field">
          <label className="item-form-label">Origin</label>
          <input
            className="item-form-input"
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="e.g. Kashmir, India"
          />
        </div>

        {/* Season */}
        <div className="item-form-field">
          <label className="item-form-label">Season</label>
          <select
            className="item-form-input"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
          >
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Price */}
        <div className="item-form-field">
          <label className="item-form-label">Price per Kg (₹)</label>
          <input
            className="item-form-input"
            type="number"
            step="0.01"
            min="0"
            value={pricePerKg}
            onChange={(e) => setPricePerKg(e.target.value)}
            placeholder="0.00"
          />
        </div>

        {/* Image URL */}
        <div className="item-form-field">
          <label className="item-form-label">Image URL</label>
          <input
            className="item-form-input"
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>

        {/* Availability Toggle */}
        <div className="item-form-field full-width">
          <label className="item-form-label">Availability</label>
          <div className="item-toggle-wrapper">
            <button
              type="button"
              className={`item-toggle ${isAvailable ? "active" : ""}`}
              onClick={() => setIsAvailable(!isAvailable)}
            >
              <span className="item-toggle-knob" />
            </button>
            <span className="item-toggle-label">
              {isAvailable
                ? "✅ Available / In Stock"
                : "❌ Unavailable / Out of Stock"}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="item-form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!name.trim()}>
          {isEditing ? "Update Item" : "Add Item"}
        </Button>
      </div>
    </form>
  );
}
