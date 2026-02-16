import React, { useState } from "react";
import type { Column, Table, DataType } from "../../types/schema";
import { useSchema } from "../../context/SchemaContext";
import { DataTypeSelect } from "./DataTypeSelect";
import { Button, Input, Select, ConfirmModal } from "../common";
import "./ColumnEditor.css";

interface ColumnEditorProps {
  table: Table;
  column: Column;
  onClose?: () => void;
  allTables: Table[];
}

export function ColumnEditor({
  table,
  column,
  onClose,
  allTables,
}: ColumnEditorProps) {
  const { updateColumn, deleteColumn } = useSchema();
  const [localColumn, setLocalColumn] = useState<Column>(column);
  const [showDelete, setShowDelete] = useState(false);

  const handleChange = <K extends keyof Column>(key: K, value: Column[K]) => {
    setLocalColumn((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    updateColumn(table.id, column.id, localColumn);
    onClose?.();
  };

  const handleDelete = () => {
    deleteColumn(table.id, column.id);
    onClose?.();
  };

  // Get available foreign key tables (exclude self)
  const foreignKeyOptions = allTables
    .filter((t) => t.id !== table.id)
    .flatMap((t) =>
      t.columns.map((c) => ({
        value: `${t.name}.${c.name}`,
        label: `${t.name}.${c.name}`,
      })),
    );

  return (
    <div className="column-editor">
      <div className="column-editor-grid">
        <Input
          label="Column Name"
          value={localColumn.name}
          onChange={(e) => handleChange("name", e.target.value)}
          fullWidth
        />

        <DataTypeSelect
          label="Data Type"
          value={localColumn.type}
          onChange={(type) => handleChange("type", type)}
        />
      </div>

      <div className="column-editor-options">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={localColumn.isPrimaryKey}
            onChange={(e) => handleChange("isPrimaryKey", e.target.checked)}
          />
          <span>Primary Key</span>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={!localColumn.isNullable}
            onChange={(e) => handleChange("isNullable", !e.target.checked)}
          />
          <span>NOT NULL</span>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={localColumn.isUnique}
            onChange={(e) => handleChange("isUnique", e.target.checked)}
          />
          <span>Unique</span>
        </label>
      </div>

      <Input
        label="Default Value"
        value={localColumn.defaultValue || ""}
        onChange={(e) => handleChange("defaultValue", e.target.value)}
        placeholder="Optional default value"
        fullWidth
      />

      {foreignKeyOptions.length > 0 && (
        <div className="foreign-key-section">
          <label className="select-label">Foreign Key (Optional)</label>
          <Select
            options={[{ value: "", label: "None" }, ...foreignKeyOptions]}
            value={
              localColumn.foreignKey
                ? `${localColumn.foreignKey.table}.${localColumn.foreignKey.column}`
                : ""
            }
            onChange={(val) => {
              if (val === "") {
                handleChange("foreignKey", undefined);
              } else {
                const [fkTable, fkColumn] = val.split(".");
                handleChange("foreignKey", {
                  table: fkTable,
                  column: fkColumn,
                });
              }
            }}
            fullWidth
          />
        </div>
      )}

      <div className="column-editor-actions">
        {!column.isPrimaryKey && (
          <Button
            variant="danger"
            size="small"
            onClick={() => setShowDelete(true)}
          >
            Delete Column
          </Button>
        )}
        <div className="actions-right">
          <Button variant="ghost" size="small" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="small" onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Column"
        message={`Are you sure you want to delete the column "${column.name}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
}
