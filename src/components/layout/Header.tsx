// ═══════════════════════════════════════════════════════════════
// Header — Top bar with breadcrumbs & search
// ═══════════════════════════════════════════════════════════════

import React from "react";
import "./Header.css";

interface Breadcrumb {
  label: string;
  icon?: string;
  onClick?: () => void;
}

interface HeaderProps {
  breadcrumbs: Breadcrumb[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  actions?: React.ReactNode;
}

export function Header({
  breadcrumbs,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  actions,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-left">
        <nav className="header-breadcrumbs">
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="breadcrumb-separator">›</span>}
              <span
                className={`breadcrumb-item ${
                  crumb.onClick ? "clickable" : ""
                } ${i === breadcrumbs.length - 1 ? "current" : ""}`}
                onClick={crumb.onClick}
              >
                {crumb.icon && <span>{crumb.icon} </span>}
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="header-right">
        {onSearchChange && (
          <div className="header-search">
            <span className="header-search-icon">🔍</span>
            <input
              type="text"
              value={searchValue || ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
            />
          </div>
        )}
        {actions}
      </div>
    </header>
  );
}
