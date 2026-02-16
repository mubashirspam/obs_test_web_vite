import React, { useState } from "react";
import type { Table, Column } from "../../types/schema";
import { useSchema } from "../../context/SchemaContext";
import { Button, Modal, ConfirmModal } from "../common";
import { ColumnEditor } from "./ColumnEditor";
import "./TableCard.css";

interface TableCardProps {
  table: Table;
  allTables: Table[];
  onViewRecords?: (table: Table) => void;
}

export function TableCard({ table, allTables, onViewRecords }: TableCardProps) {
  const { updateTable, deleteTable, addColumn } = useSchema();
  const [isEditing, setIsEditing] = useState(false);
  const [tableName, setTableName] = useState(table.name);
  const [showDelete, setShowDelete] = useState(false);
  const [editingColumn, setEditingColumn] = useState<Column | null>(null);

  const handleSaveName = () => {
    if (tableName.trim() && tableName !== table.name) {
      updateTable(table.id, tableName.trim());
    }
    setIsEditing(false);
  };

  const handleAddColumn = () => {
    addColumn(table.id, { name: `col_${table.columns.length}` });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "INTEGER":
        return "#4facfe";
      case "TEXT":
        return "#43e97b";
      case "REAL":
        return "#f093fb";
      case "BOOLEAN":
        return "#fa709a";
      case "DATETIME":
        return "#fee140";
      case "BLOB":
        return "#a8edea";
      default:
        return "#999";
    }
  };

  return (
    <div className="table-card">
      <div className="table-card-header">
        {isEditing ? (
          <input
            className="table-name-input"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
            autoFocus
          />
        ) : (
          <h3 className="table-name" onClick={() => setIsEditing(true)}>
            📊 {table.name}
          </h3>
        )}
        <div className="table-actions">
          <button
            className="icon-btn"
            onClick={handleAddColumn}
            title="Add Column"
          >
            ➕
          </button>
          {onViewRecords && (
            <button
              className="icon-btn"
              onClick={() => onViewRecords(table)}
              title="View Records"
            >
              📋
            </button>
          )}
          <button
            className="icon-btn danger"
            onClick={() => setShowDelete(true)}
            title="Delete Table"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="columns-list">
        {table.columns.map((column) => (
          <div
            key={column.id}
            className="column-item"
            onClick={() => setEditingColumn(column)}
          >
            <div className="column-info">
              <span className="column-name">
                {column.isPrimaryKey && <span className="key-icon">🔑</span>}
                {column.foreignKey && <span className="fk-icon">🔗</span>}
                {column.name}
              </span>
              <span
                className="column-type"
                style={{ color: getTypeColor(column.type) }}
              >
                {column.type}
              </span>
            </div>
            <div className="column-constraints">
              {!column.isNullable && (
                <span className="constraint">NOT NULL</span>
              )}
              {column.isUnique && !column.isPrimaryKey && (
                <span className="constraint">UNIQUE</span>
              )}
              {column.defaultValue && (
                <span className="constraint">DEFAULT</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="table-card-footer">
        <span className="table-meta">
          {table.columns.length} column{table.columns.length !== 1 ? "s" : ""}
        </span>
      </div>

      <Modal
        isOpen={editingColumn !== null}
        onClose={() => setEditingColumn(null)}
        title={`Edit Column: ${editingColumn?.name}`}
        size="medium"
      >
        {editingColumn && (
          <ColumnEditor
            table={table}
            column={editingColumn}
            allTables={allTables}
            onClose={() => setEditingColumn(null)}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => deleteTable(table.id)}
        title="Delete Table"
        message={`Are you sure you want to delete the table "${table.name}"? This will remove all associated data and cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
}
