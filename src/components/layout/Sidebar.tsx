// ═══════════════════════════════════════════════════════════════
// Sidebar — Category navigation & quick actions
// ═══════════════════════════════════════════════════════════════

import { useCategories } from "../../context/CategoryContext";
import { useItems } from "../../context/ItemContext";
import type { Category } from "../../types/domain";
import "./Sidebar.css";

interface SidebarProps {
  activeView: string;
  activeCategoryId: number | null;
  onNavigateDashboard: () => void;
  onNavigateCategory: (id: number) => void;
  onAddCategory: () => void;
}

export function Sidebar({
  activeView,
  activeCategoryId,
  onNavigateDashboard,
  onNavigateCategory,
  onAddCategory,
}: SidebarProps) {
  const { categories } = useCategories();
  const { getItemCountByCategory } = useItems();

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <h1>🌿 FreshDB</h1>
        <p>Category Manager</p>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {/* Dashboard */}
        <button
          className={`sidebar-nav-item dashboard-link ${
            activeView === "dashboard" ? "active" : ""
          }`}
          onClick={onNavigateDashboard}
        >
          <span className="nav-icon">📊</span>
          <span className="nav-label">Dashboard</span>
        </button>

        {/* Categories section */}
        <p className="sidebar-section-title">Categories</p>

        {categories.map((cat: Category) => (
          <button
            key={cat.id}
            className={`sidebar-nav-item ${
              activeCategoryId === cat.id ? "active" : ""
            }`}
            onClick={() => onNavigateCategory(cat.id)}
          >
            <span className="nav-icon">{cat.icon || "📁"}</span>
            <span className="nav-label">{cat.name}</span>
            <span
              className="nav-color-dot"
              style={{ backgroundColor: cat.color || "#667eea" }}
            />
            <span className="nav-count">{getItemCountByCategory(cat.id)}</span>
          </button>
        ))}

        {/* Add category */}
        <button className="sidebar-add-btn" onClick={onAddCategory}>
          ➕ <span>Add Category</span>
        </button>
      </nav>

      {/* Footer stats */}
      <div className="sidebar-footer">
        <div className="sidebar-stats">
          <div className="sidebar-stat">
            <span className="stat-value">{categories.length}</span>
            <span className="stat-label">Categories</span>
          </div>
          <div className="sidebar-stat">
            <span className="stat-value">
              {categories.reduce(
                (sum, cat) => sum + getItemCountByCategory(cat.id),
                0,
              )}
            </span>
            <span className="stat-label">Items</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
