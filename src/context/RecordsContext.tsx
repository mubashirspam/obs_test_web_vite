import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { RecordData } from "../types/schema";
import {
  insertRecord,
  readAllRecords,
  updateRecordById,
  deleteRecordById,
} from "../db/dynamicCrud";
import { addNativeListener, type NativeResponse } from "../db/commands";

// Records state per table
interface TableRecords {
  [tableName: string]: RecordData[];
}

const DEFAULT_TABLE = "records";

// Context interface
interface RecordsContextValue {
  records: TableRecords;
  isLoading: boolean;
  // CRUD operations
  fetchRecords: (table: string) => void;
  createRecord: (table: string, values: RecordData) => void;
  updateRecord: (
    table: string,
    id: number | string,
    values: RecordData,
  ) => void;
  deleteRecord: (table: string, id: number | string) => void;
  // For mock/demo purposes
  setTableRecords: (table: string, records: RecordData[]) => void;
  // Editing state
  editingRecord: RecordData | null;
  setEditingRecord: (record: RecordData | null) => void;
  // Logs
  logs: string[];
  addLog: (message: string) => void;
  clearLogs: () => void;
}

const RecordsContext = createContext<RecordsContextValue | null>(null);

// Provider component
export function RecordsProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<TableRecords>({});
  const [editingRecord, setEditingRecord] = useState<RecordData | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingFetch, setPendingFetch] = useState<string | null>(null);

  // Log helper
  const addLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  // Handle native responses
  useEffect(() => {
    const unsubscribe = addNativeListener((response: NativeResponse) => {
      if (response.action === "read" && response.success && response.data) {
        // Get table name from response or pending fetch
        const tableName = (response as any).payload?.table || pendingFetch;
        if (tableName && Array.isArray(response.data)) {
          setRecords((prev) => ({
            ...prev,
            [tableName]: response.data as RecordData[],
          }));
          addLog(
            `Loaded ${(response.data as RecordData[]).length} records from "${tableName}"`,
          );
        }
        setIsLoading(false);
        setPendingFetch(null);
      } else if (
        response.action === "fetchRecords" &&
        response.success &&
        response.data
      ) {
        const tableName = (response as any).payload?.table || pendingFetch;
        if (tableName && Array.isArray(response.data)) {
          setRecords((prev) => ({
            ...prev,
            [tableName]: response.data as RecordData[],
          }));
          addLog(
            `Loaded ${(response.data as RecordData[]).length} records from "${tableName}"`,
          );
        }
        setIsLoading(false);
        setPendingFetch(null);
      } else if (!response.success && response.error) {
        addLog(`Error: ${response.error}`);
        setIsLoading(false);
        setPendingFetch(null);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [addLog, pendingFetch]);

  // Fetch records from a table
  const fetchRecords = useCallback(
    (table: string) => {
      setIsLoading(true);
      setPendingFetch(table);
      readAllRecords(table);
      addLog(`Fetching records from "${table}"`);

      // Timeout fallback
      setTimeout(() => {
        setIsLoading(false);
        setPendingFetch(null);
      }, 3000);
    },
    [addLog],
  );

  useEffect(() => {
    setTimeout(() => {
      fetchRecords(DEFAULT_TABLE);
    }, 0);
  }, [fetchRecords]);

  // Create a new record
  // const createRecord = useCallback(
  //   (table: string, values: RecordData) => {
  //     insertRecord(table, values);
  //     addLog(`Creating record in "${table}"`);

  //     // Optimistic update for demo
  //     setRecords((prev) => ({
  //       ...prev,
  //       [table]: [
  //         ...(prev[table] || []),
  //         { ...values, id: values.id || Date.now() },
  //       ],
  //     }));
  //   },
  //   [addLog],
  // );

  const createRecord = useCallback(
    (table: string, values: RecordData) => {
      insertRecord(table, values);
      addLog(`Creating record in "${table}"`);

      // Delay fetch slightly to allow native DB write
      setTimeout(() => {
        fetchRecords(table);
      }, 100);
    },
    [addLog, fetchRecords],
  );

  // Update a record
  // const updateRecord = useCallback(
  //   (table: string, id: number | string, values: RecordData) => {
  //     updateRecordById(table, id, values);
  //     addLog(`Updating record ${id} in "${table}"`);

  //     // Optimistic update for demo
  //     setRecords((prev) => ({
  //       ...prev,
  //       [table]: (prev[table] || []).map((r) =>
  //         r.id === id ? { ...r, ...values } : r,
  //       ),
  //     }));
  //     setEditingRecord(null);
  //   },
  //   [addLog],
  // );

  const updateRecord = useCallback(
    (table: string, id: number | string, values: RecordData) => {
      updateRecordById(table, id, values);
      addLog(`Updating record ${id} in "${table}"`);

      setTimeout(() => {
        fetchRecords(table);
      }, 100);

      setEditingRecord(null);
    },
    [addLog, fetchRecords],
  );

  // Delete a record
  // const deleteRecord = useCallback(
  //   (table: string, id: number | string) => {
  //     deleteRecordById(table, id);
  //     addLog(`Deleting record ${id} from "${table}"`);

  //     // Optimistic update for demo
  //     setRecords((prev) => ({
  //       ...prev,
  //       [table]: (prev[table] || []).filter((r) => r.id !== id),
  //     }));
  //   },
  //   [addLog],
  // );

  const deleteRecord = useCallback(
    (table: string, id: number | string) => {
      deleteRecordById(table, id);
      addLog(`Deleting record ${id} from "${table}"`);

      setTimeout(() => {
        fetchRecords(table);
      }, 100);
    },
    [addLog, fetchRecords],
  );

  // Set records for a table (for mock/demo)
  const setTableRecords = useCallback(
    (table: string, tableRecords: RecordData[]) => {
      setRecords((prev) => ({
        ...prev,
        [table]: tableRecords,
      }));
    },
    [],
  );

  const value: RecordsContextValue = {
    records,
    isLoading,
    fetchRecords,
    createRecord,
    updateRecord,
    deleteRecord,
    setTableRecords,
    editingRecord,
    setEditingRecord,
    logs,
    addLog,
    clearLogs,
  };

  return (
    <RecordsContext.Provider value={value}>{children}</RecordsContext.Provider>
  );
}

// Hook to use records context
export function useRecords() {
  const context = useContext(RecordsContext);
  if (!context) {
    throw new Error("useRecords must be used within a RecordsProvider");
  }
  return context;
}
