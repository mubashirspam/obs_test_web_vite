// ═══════════════════════════════════════════════════════════════
// App — Main application shell with routing
// ═══════════════════════════════════════════════════════════════

import { useState, useCallback } from "react";
import { CategoryProvider, useCategories } from "./context/CategoryContext";
import { ItemProvider, useItems } from "./context/ItemContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { CategoryForm } from "./components/category/CategoryForm";
import { Dashboard } from "./pages/Dashboard";
import { CategoryPage } from "./pages/CategoryPage";
import { Modal, ConfirmModal } from "./components/common";
import type { Category, CategoryFormData } from "./types/domain";
import "./App.css";

// ── View State ──────────────────────────────────────────────
type AppView = "dashboard" | "category";

interface ViewState {
  view: AppView;
  categoryId: number | null;
}

// ── App Content (inside providers) ──────────────────────────
function AppContent() {
  const { addCategory, editCategory, removeCategory, getCategoryById } =
    useCategories();
  const { setSearchTerm, searchTerm } = useItems();

  const [viewState, setViewState] = useState<ViewState>({
    view: "dashboard",
    categoryId: null,
  });

  // Category form state
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState<number | null>(null);

  // ── Navigation ──────────────────────────────────────────
  const navigateDashboard = useCallback(() => {
    setViewState({ view: "dashboard", categoryId: null });
    setSearchTerm("");
  }, [setSearchTerm]);

  const navigateCategory = useCallback(
    (id: number) => {
      setViewState({ view: "category", categoryId: id });
      setSearchTerm("");
    },
    [setSearchTerm],
  );

  // ── Category CRUD handlers ──────────────────────────────
  const handleAddCategory = useCallback(() => {
    setEditingCategory(null);
    setShowCategoryForm(true);
  }, []);

  const handleEditCategory = useCallback((category: Category) => {
    setEditingCategory(category);
    setShowCategoryForm(true);
  }, []);

  const handleCategorySubmit = useCallback(
    (data: CategoryFormData) => {
      if (editingCategory) {
        editCategory(editingCategory.id, data);
      } else {
        addCategory(data);
      }
      setShowCategoryForm(false);
      setEditingCategory(null);
    },
    [editingCategory, editCategory, addCategory],
  );

  const handleDeleteCategory = useCallback((id: number) => {
    setDeleteCategoryId(id);
  }, []);

  const confirmDeleteCategory = useCallback(() => {
    if (deleteCategoryId !== null) {
      removeCategory(deleteCategoryId);
      // If we're viewing the deleted category, go back
      if (viewState.categoryId === deleteCategoryId) {
        navigateDashboard();
      }
      setDeleteCategoryId(null);
    }
  }, [
    deleteCategoryId,
    removeCategory,
    viewState.categoryId,
    navigateDashboard,
  ]);

  // ── Breadcrumbs ─────────────────────────────────────────
  const activeCategory =
    viewState.categoryId !== null
      ? getCategoryById(viewState.categoryId)
      : null;

  const breadcrumbs: { label: string; icon?: string; onClick?: () => void }[] =
    [
      {
        label: "FreshDB",
        icon: "🌿",
        onClick: navigateDashboard,
      },
    ];

  if (viewState.view === "dashboard") {
    breadcrumbs.push({ label: "Dashboard", icon: "📊" });
  } else if (activeCategory) {
    breadcrumbs.push({
      label: "Categories",
      onClick: navigateDashboard,
    });
    breadcrumbs.push({
      label: activeCategory.name,
      icon: activeCategory.icon,
    });
  }

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <Sidebar
        activeView={viewState.view}
        activeCategoryId={viewState.categoryId}
        onNavigateDashboard={navigateDashboard}
        onNavigateCategory={navigateCategory}
        onAddCategory={handleAddCategory}
      />

      {/* Main content area */}
      <main className="app-main">
        <Header
          breadcrumbs={breadcrumbs}
          searchValue={viewState.view === "category" ? searchTerm : undefined}
          onSearchChange={
            viewState.view === "category" ? setSearchTerm : undefined
          }
          searchPlaceholder="Search items..."
        />

        <div className="app-content">
          {viewState.view === "dashboard" && (
            <Dashboard
              onSelectCategory={navigateCategory}
              onEditCategory={handleEditCategory}
              onDeleteCategory={handleDeleteCategory}
              onAddCategory={handleAddCategory}
            />
          )}

          {viewState.view === "category" && viewState.categoryId !== null && (
            <CategoryPage
              categoryId={viewState.categoryId}
              onEditCategory={handleEditCategory}
            />
          )}
        </div>
      </main>

      {/* Category Create/Edit Modal */}
      <Modal
        isOpen={showCategoryForm}
        onClose={() => {
          setShowCategoryForm(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? "Edit Category" : "Create Category"}
        size="medium"
      >
        <CategoryForm
          category={editingCategory}
          onSubmit={handleCategorySubmit}
          onCancel={() => {
            setShowCategoryForm(false);
            setEditingCategory(null);
          }}
        />
      </Modal>

      {/* Delete Category Confirm */}
      <ConfirmModal
        isOpen={deleteCategoryId !== null}
        onClose={() => setDeleteCategoryId(null)}
        onConfirm={confirmDeleteCategory}
        title="Delete Category"
        message="Are you sure? This will permanently delete the category and all items within it."
        confirmText="Delete Category"
      />
    </div>
  );
}

// ── Root App — wraps providers ──────────────────────────────
function App() {
  return (
    <CategoryProvider>
      <ItemProvider>
        <AppContent />
      </ItemProvider>
    </CategoryProvider>
  );
}

export default App;
