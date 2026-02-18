import { sendToNative } from "./commands";
import type { Schema, Column } from "../types/schema";
import type { MigrationPayload } from "../types/db";

/**
 * Build column definition string from Column object
 */
function buildColumnDef(col: Column): string {
  let def = col.type;

  if (col.isPrimaryKey) {
    def += " PRIMARY KEY";
  }
  if (!col.isNullable && !col.isPrimaryKey) {
    def += " NOT NULL";
  }
  if (col.isUnique && !col.isPrimaryKey) {
    def += " UNIQUE";
  }
  if (col.defaultValue !== undefined && col.defaultValue !== "") {
    // Handle string defaults with quotes
    if (col.type === "TEXT" || col.type === "DATETIME") {
      def += ` DEFAULT '${col.defaultValue}'`;
    } else {
      def += ` DEFAULT ${col.defaultValue}`;
    }
  }
  if (col.foreignKey) {
    def += ` REFERENCES ${col.foreignKey.table}(${col.foreignKey.column})`;
  }

  return def;
}

/**
 * Generate migration payload from schema
 */
export function generateMigration(schema: Schema): MigrationPayload {
  return {
    version: schema.version,
    tables: schema.tables.map((table) => ({
      name: table.name,
      columns: Object.fromEntries(
        table.columns.map((col) => [col.name, buildColumnDef(col)]),
      ),
    })),
  };
}

/**
 * Run migration for the given schema
 */
export function runMigration(schema: Schema): void {
  const payload = generateMigration(schema);

  sendToNative({
    type: "db",
    action: "migrate",
    payload: payload as unknown as Record<string, unknown>,
  });
}

/**
 * Get human-readable migration preview
 */
export function getMigrationPreview(schema: Schema): string {
  const payload = generateMigration(schema);

  let preview = `-- Migration v${payload.version}\n\n`;

  for (const table of payload.tables) {
    preview += `CREATE TABLE IF NOT EXISTS ${table.name} (\n`;
    const columnDefs = Object.entries(table.columns)
      .map(([name, def]) => `  ${name} ${def}`)
      .join(",\n");
    preview += columnDefs;
    preview += "\n);\n\n";
  }

  return preview;
}
