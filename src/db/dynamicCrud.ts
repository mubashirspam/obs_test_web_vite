import { sendToNative } from "./commands";
import type { RecordData } from "../types/schema";

/**
 * Insert a record into any table
 */
export function insertRecord(table: string, values: RecordData): void {
  sendToNative({
    type: "db",
    action: "create",
    payload: {
      table,
      values,
    },
  });
}

/**
 * Read records from any table
 */
export function readRecords(
  table: string,
  where?: string,
  args?: unknown[],
): void {
  sendToNative({
    type: "db",
    action: "read",
    payload: {
      table,
      where,
      args,
    },
  });
}

/**
 * Read all records from a table
 */
export function readAllRecords(table: string): void {
  sendToNative({
    type: "db",
    action: "read",
    payload: {
      table,
    },
  });
}

/**
 * Update records in any table
 */
export function updateRecord(
  table: string,
  values: RecordData,
  where: string,
  args: unknown[],
): void {
  sendToNative({
    type: "db",
    action: "update",
    payload: {
      table,
      values,
      where,
      args,
    },
  });
}

/**
 * Delete records from any table
 */
export function deleteRecord(
  table: string,
  where: string,
  args: unknown[],
): void {
  sendToNative({
    type: "db",
    action: "delete",
    payload: {
      table,
      where,
      args,
    },
  });
}

/**
 * Delete a record by ID
 */
export function deleteRecordById(table: string, id: number | string): void {
  deleteRecord(table, "id = ?", [id]);
}

/**
 * Update a record by ID
 */
export function updateRecordById(
  table: string,
  id: number | string,
  values: RecordData,
): void {
  updateRecord(table, values, "id = ?", [id]);
}
