// Supported SQL data types
export type DataType =
  | "INTEGER"
  | "TEXT"
  | "REAL"
  | "BLOB"
  | "BOOLEAN"
  | "DATETIME";

export const DATA_TYPES: DataType[] = [
  "INTEGER",
  "TEXT",
  "REAL",
  "BLOB",
  "BOOLEAN",
  "DATETIME",
];

// Column definition
export interface Column {
  id: string;
  name: string;
  type: DataType;
  isPrimaryKey: boolean;
  isNullable: boolean;
  isUnique: boolean;
  defaultValue?: string;
  foreignKey?: {
    table: string;
    column: string;
  };
}

// Table definition
export interface Table {
  id: string;
  name: string;
  columns: Column[];
  createdAt: number;
  updatedAt: number;
}

// Complete schema
export interface Schema {
  version: number;
  tables: Table[];
}

// Relation display info
export interface Relation {
  id: string;
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
  type: "one-to-one" | "one-to-many";
}

// Record data type
export type RecordData = Record<string, unknown>;

// Helper to generate unique IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Create default column
export function createDefaultColumn(name: string = "new_column"): Column {
  return {
    id: generateId(),
    name,
    type: "TEXT",
    isPrimaryKey: false,
    isNullable: true,
    isUnique: false,
  };
}

// Create default table with id column
export function createDefaultTable(name: string = "new_table"): Table {
  return {
    id: generateId(),
    name,
    columns: [
      {
        id: generateId(),
        name: "id",
        type: "INTEGER",
        isPrimaryKey: true,
        isNullable: false,
        isUnique: true,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}
