import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
} from "react";
import type { Schema, Table, Column } from "../types/schema";
import {
  generateId,
  createDefaultTable,
  createDefaultColumn,
} from "../types/schema";
import { runMigration } from "../db/migrationGenerator";
import {
  addNativeListener,
  fetchSchemaFromNative,
  type NativeResponse,
} from "../db/commands";

// Storage key for persistence
const SCHEMA_STORAGE_KEY = "schema_builder_schema";

// Initial schema state
const initialSchema: Schema = {
  version: 1,
  tables: [],
};

// Action types
type SchemaAction =
  | { type: "SET_SCHEMA"; payload: Schema }
  | { type: "ADD_TABLE"; payload: { name: string } }
  | { type: "UPDATE_TABLE"; payload: { id: string; name: string } }
  | { type: "DELETE_TABLE"; payload: { id: string } }
  | {
      type: "ADD_COLUMN";
      payload: { tableId: string; column?: Partial<Column> };
    }
  | {
      type: "UPDATE_COLUMN";
      payload: { tableId: string; columnId: string; column: Partial<Column> };
    }
  | { type: "DELETE_COLUMN"; payload: { tableId: string; columnId: string } }
  | { type: "INCREMENT_VERSION" }
  | { type: "RESET_SCHEMA" }
  | { type: "MERGE_NATIVE_TABLES"; payload: { tables: Table[] } };

// Reducer
function schemaReducer(state: Schema, action: SchemaAction): Schema {
  switch (action.type) {
    case "SET_SCHEMA":
      return action.payload;

    case "ADD_TABLE": {
      const newTable = createDefaultTable(action.payload.name);
      return {
        ...state,
        version: state.version + 1,
        tables: [...state.tables, newTable],
      };
    }

    case "UPDATE_TABLE": {
      return {
        ...state,
        version: state.version + 1,
        tables: state.tables.map((t) =>
          t.id === action.payload.id
            ? { ...t, name: action.payload.name, updatedAt: Date.now() }
            : t,
        ),
      };
    }

    case "DELETE_TABLE": {
      return {
        ...state,
        version: state.version + 1,
        tables: state.tables.filter((t) => t.id !== action.payload.id),
      };
    }

    case "ADD_COLUMN": {
      const newColumn = {
        ...createDefaultColumn(),
        ...action.payload.column,
      };
      return {
        ...state,
        version: state.version + 1,
        tables: state.tables.map((t) =>
          t.id === action.payload.tableId
            ? {
                ...t,
                columns: [...t.columns, newColumn],
                updatedAt: Date.now(),
              }
            : t,
        ),
      };
    }

    case "UPDATE_COLUMN": {
      return {
        ...state,
        version: state.version + 1,
        tables: state.tables.map((t) =>
          t.id === action.payload.tableId
            ? {
                ...t,
                columns: t.columns.map((c) =>
                  c.id === action.payload.columnId
                    ? { ...c, ...action.payload.column }
                    : c,
                ),
                updatedAt: Date.now(),
              }
            : t,
        ),
      };
    }

    case "DELETE_COLUMN": {
      return {
        ...state,
        version: state.version + 1,
        tables: state.tables.map((t) =>
          t.id === action.payload.tableId
            ? {
                ...t,
                columns: t.columns.filter(
                  (c) => c.id !== action.payload.columnId,
                ),
                updatedAt: Date.now(),
              }
            : t,
        ),
      };
    }

    case "MERGE_NATIVE_TABLES": {
      // Merge tables from native SQLite with existing schema
      // Native tables that don't exist locally will be added
      const existingNames = new Set(state.tables.map((t) => t.name));
      const newTables = action.payload.tables.filter(
        (t) => !existingNames.has(t.name),
      );
      if (newTables.length === 0) return state;
      return {
        ...state,
        tables: [...state.tables, ...newTables],
      };
    }

    case "INCREMENT_VERSION":
      return { ...state, version: state.version + 1 };

    case "RESET_SCHEMA":
      return { ...initialSchema, version: state.version + 1 };

    default:
      return state;
  }
}

// Context interface
interface SchemaContextValue {
  schema: Schema;
  isLoading: boolean;
  // Table actions
  addTable: (name: string) => void;
  updateTable: (id: string, name: string) => void;
  deleteTable: (id: string) => void;
  getTable: (id: string) => Table | undefined;
  getTableByName: (name: string) => Table | undefined;
  // Column actions
  addColumn: (tableId: string, column?: Partial<Column>) => void;
  updateColumn: (
    tableId: string,
    columnId: string,
    column: Partial<Column>,
  ) => void;
  deleteColumn: (tableId: string, columnId: string) => void;
  // Migration
  runCurrentMigration: () => void;
  resetSchema: () => void;
  // Sync
  refreshFromNative: () => void;
  // Logs
  logs: string[];
  addLog: (message: string) => void;
  clearLogs: () => void;
}

const SchemaContext = createContext<SchemaContextValue | null>(null);

// Provider component
export function SchemaProvider({ children }: { children: React.ReactNode }) {
  const [schema, dispatch] = useReducer(schemaReducer, initialSchema);
  const [logs, setLogs] = React.useState<string[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // Log helper
  const addLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  // Convert native table format to our Table type
  const parseNativeTables = useCallback((data: unknown): Table[] => {
    if (!Array.isArray(data)) return [];
    return data.map((item: any) => {
      const columns: Column[] = [];
      if (item.columns) {
        Object.entries(item.columns).forEach(([name, type]) => {
          const typeStr = String(type);
          const isPrimaryKey = typeStr.includes("PRIMARY KEY");
          columns.push({
            id: generateId(),
            name,
            type: typeStr.includes("INTEGER")
              ? "INTEGER"
              : typeStr.includes("REAL")
                ? "REAL"
                : typeStr.includes("BLOB")
                  ? "BLOB"
                  : "TEXT",
            isPrimaryKey,
            isNullable: !typeStr.includes("NOT NULL") && !isPrimaryKey,
            isUnique: typeStr.includes("UNIQUE") || isPrimaryKey,
          });
        });
      }
      return {
        id: generateId(),
        name: item.name || "unknown",
        columns,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    });
  }, []);

  // Handle native responses
  useEffect(() => {
    const unsubscribe = addNativeListener((response: NativeResponse) => {
      if (
        response.action === "fetchSchema" &&
        response.success &&
        response.data
      ) {
        const tables = parseNativeTables(response.data);
        if (tables.length > 0) {
          dispatch({ type: "MERGE_NATIVE_TABLES", payload: { tables } });
          addLog(`Loaded ${tables.length} tables from native SQLite`);
        }
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [addLog, parseNativeTables]);

  // Load schema from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SCHEMA_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        dispatch({ type: "SET_SCHEMA", payload: parsed });
      }
    } catch (e) {
      console.error("Failed to load schema from storage:", e);
    }

    // Also try to fetch from native SQLite
    const requestId = fetchSchemaFromNative();
    if (requestId) {
      addLog("Requesting schema from native SQLite...");
    } else {
      setIsLoading(false);
    }

    // Set loading to false after timeout if no response
    const timeout = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timeout);
  }, [addLog]);

  // Save schema to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(SCHEMA_STORAGE_KEY, JSON.stringify(schema));
    } catch (e) {
      console.error("Failed to save schema to storage:", e);
    }
  }, [schema]);

  // Refresh from native
  const refreshFromNative = useCallback(() => {
    setIsLoading(true);
    const requestId = fetchSchemaFromNative();
    if (requestId) {
      addLog("Refreshing schema from native SQLite...");
    } else {
      setIsLoading(false);
      addLog("Native bridge not available");
    }
  }, [addLog]);

  // Table actions
  const addTable = useCallback(
    (name: string) => {
      dispatch({ type: "ADD_TABLE", payload: { name } });
      addLog(`Table "${name}" created`);
    },
    [addLog],
  );

  const updateTable = useCallback(
    (id: string, name: string) => {
      dispatch({ type: "UPDATE_TABLE", payload: { id, name } });
      addLog(`Table renamed to "${name}"`);
    },
    [addLog],
  );

  const deleteTable = useCallback(
    (id: string) => {
      const table = schema.tables.find((t) => t.id === id);
      dispatch({ type: "DELETE_TABLE", payload: { id } });
      addLog(`Table "${table?.name || id}" deleted`);
    },
    [schema.tables, addLog],
  );

  const getTable = useCallback(
    (id: string) => {
      return schema.tables.find((t) => t.id === id);
    },
    [schema.tables],
  );

  const getTableByName = useCallback(
    (name: string) => {
      return schema.tables.find((t) => t.name === name);
    },
    [schema.tables],
  );

  // Column actions
  const addColumn = useCallback(
    (tableId: string, column?: Partial<Column>) => {
      dispatch({ type: "ADD_COLUMN", payload: { tableId, column } });
      addLog(`Column added to table`);
    },
    [addLog],
  );

  const updateColumn = useCallback(
    (tableId: string, columnId: string, column: Partial<Column>) => {
      dispatch({
        type: "UPDATE_COLUMN",
        payload: { tableId, columnId, column },
      });
      addLog(`Column "${column.name || columnId}" updated`);
    },
    [addLog],
  );

  const deleteColumn = useCallback(
    (tableId: string, columnId: string) => {
      dispatch({ type: "DELETE_COLUMN", payload: { tableId, columnId } });
      addLog(`Column deleted`);
    },
    [addLog],
  );

  // Migration
  const runCurrentMigration = useCallback(() => {
    runMigration(schema);
    addLog(`Migration v${schema.version} sent to native bridge`);
  }, [schema, addLog]);

  const resetSchema = useCallback(() => {
    dispatch({ type: "RESET_SCHEMA" });
    addLog("Schema reset");
  }, [addLog]);

  const value: SchemaContextValue = {
    schema,
    isLoading,
    addTable,
    updateTable,
    deleteTable,
    getTable,
    getTableByName,
    addColumn,
    updateColumn,
    deleteColumn,
    runCurrentMigration,
    resetSchema,
    refreshFromNative,
    logs,
    addLog,
    clearLogs,
  };

  return (
    <SchemaContext.Provider value={value}>{children}</SchemaContext.Provider>
  );
}

// Hook to use schema context
export function useSchema() {
  const context = useContext(SchemaContext);
  if (!context) {
    throw new Error("useSchema must be used within a SchemaProvider");
  }
  return context;
}
