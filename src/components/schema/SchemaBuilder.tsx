import React, { useState } from "react";
import { useSchema } from "../../context/SchemaContext";
import type { Table } from "../../types/schema";
import { Button, Input, Modal } from "../common";
import { TableCard } from "./TableCard";
import { getMigrationPreview } from "../../db/migrationGenerator";
import "./SchemaBuilder.css";

interface SchemaBuilderProps {
  onViewRecords?: (table: Table) => void;
}

export function SchemaBuilder({ onViewRecords }: SchemaBuilderProps) {
  const {
    schema,
    isLoading,
    addTable,
    runCurrentMigration,
    resetSchema,
    refreshFromNative,
    logs,
    clearLogs,
  } = useSchema();
  const [showNewTable, setShowNewTable] = useState(false);
  const [newTableName, setNewTableName] = useState("");
  const [showMigrationPreview, setShowMigrationPreview] = useState(false);

  const handleCreateTable = () => {
    if (newTableName.trim()) {
      addTable(newTableName.trim());
      setNewTableName("");
      setShowNewTable(false);
    }
  };

  const migrationPreview = getMigrationPreview(schema);

  return (
    <div className="schema-builder">
      <header className="schema-header">
        <div className="schema-title">
          <h1>🏗️ Schema Builder</h1>
          <span className="schema-version">v{schema.version}</span>
        </div>
        <div className="schema-actions">
          <Button
            variant="ghost"
            size="small"
            onClick={refreshFromNative}
            disabled={isLoading}
          >
            🔄 Sync
          </Button>
          <Button
            variant="ghost"
            size="small"
            onClick={() => setShowMigrationPreview(true)}
          >
            👁️ Preview
          </Button>
          <Button
            variant="secondary"
            size="small"
            onClick={runCurrentMigration}
          >
            🚀 Migrate
          </Button>
          <Button
            variant="primary"
            size="small"
            onClick={() => setShowNewTable(true)}
          >
            ➕ New
          </Button>
        </div>
      </header>

      {isLoading ? (
        <div className="empty-state">
          <div className="loading-spinner"></div>
          <p>Loading from native SQLite...</p>
        </div>
      ) : schema.tables.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h2>No Tables Yet</h2>
          <p>Create your first table to get started with schema design.</p>
          <Button variant="primary" onClick={() => setShowNewTable(true)}>
            Create Table
          </Button>
        </div>
      ) : (
        <div className="tables-grid">
          {schema.tables.map((table) => (
            <TableCard
              key={table.id}
              table={table}
              allTables={schema.tables}
              onViewRecords={onViewRecords}
            />
          ))}
        </div>
      )}

      <div className="command-log">
        <div className="log-header">
          <span>📋 Command Log</span>
          <div className="log-actions">
            <button className="log-btn" onClick={refreshFromNative}>
              Sync Native
            </button>
            <button className="log-btn" onClick={resetSchema}>
              Reset
            </button>
            <button className="log-btn" onClick={clearLogs}>
              Clear
            </button>
          </div>
        </div>
        <div className="log-content">
          {logs.length === 0 ? (
            <p className="log-empty">No commands yet...</p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="log-entry">
                {log}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Table Modal */}
      <Modal
        isOpen={showNewTable}
        onClose={() => setShowNewTable(false)}
        title="Create New Table"
        size="small"
      >
        <div className="new-table-form">
          <Input
            label="Table Name"
            value={newTableName}
            onChange={(e) => setNewTableName(e.target.value)}
            placeholder="e.g., users, products, orders"
            fullWidth
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleCreateTable()}
          />
          <p className="form-hint">
            A primary key column (id) will be added automatically.
          </p>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowNewTable(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateTable}
              disabled={!newTableName.trim()}
            >
              Create Table
            </Button>
          </div>
        </div>
      </Modal>

      {/* Migration Preview Modal */}
      <Modal
        isOpen={showMigrationPreview}
        onClose={() => setShowMigrationPreview(false)}
        title="Migration SQL Preview"
        size="large"
      >
        <div className="migration-preview">
          <pre className="sql-preview">
            {migrationPreview || "-- No tables defined"}
          </pre>
          <div className="form-actions">
            <Button
              variant="ghost"
              onClick={() => setShowMigrationPreview(false)}
            >
              Close
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                runCurrentMigration();
                setShowMigrationPreview(false);
              }}
            >
              🚀 Run Migration
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
