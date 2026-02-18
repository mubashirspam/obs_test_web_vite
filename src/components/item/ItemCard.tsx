// ═══════════════════════════════════════════════════════════════
// Item Card — Single item display
// ═══════════════════════════════════════════════════════════════

import type { Item } from "../../types/domain";
import "./ItemCard.css";

interface ItemCardProps {
  item: Item;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
}

export function ItemCard({ item, onEdit, onDelete }: ItemCardProps) {
  return (
    <div className="item-card">
      {/* Leading — Price & availability */}
      <div className="item-card-leading">
        <span className="item-card-price">
          ₹{item.price_per_kg.toFixed(0)}/kg
        </span>
        <span
          className={`item-card-availability ${
            item.is_available ? "available" : "unavailable"
          }`}
        >
          {item.is_available ? "In Stock" : "Out"}
        </span>
      </div>

      {/* Content */}
      <div className="item-card-content">
        <h4 className="item-card-name">{item.name}</h4>
        {item.description && (
          <p className="item-card-desc">{item.description}</p>
        )}
        <div className="item-card-meta">
          {item.origin && (
            <span className="item-meta-tag">
              <span className="meta-icon">📍</span>
              {item.origin}
            </span>
          )}
          {item.season && (
            <span className="item-meta-tag">
              <span className="meta-icon">🗓️</span>
              {item.season}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="item-card-actions">
        <button
          className="item-action-btn"
          onClick={() => onEdit(item)}
          title="Edit item"
        >
          ✏️
        </button>
        <button
          className="item-action-btn delete"
          onClick={() => onDelete(item.id)}
          title="Delete item"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
