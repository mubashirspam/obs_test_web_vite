// Legacy dbClient file - kept for backward compatibility
// Use dynamicCrud.ts for dynamic CRUD operations

import { sendToNative } from "./commands";
import type { RecordData } from "../types/schema";

/**
 * @deprecated Use insertRecord from dynamicCrud.ts instead
 */
export function insertVerse(data: RecordData) {
  console.warn(
    "insertVerse is deprecated. Use insertRecord from dynamicCrud.ts",
  );
  sendToNative({
    type: "db",
    action: "create",
    payload: {
      table: "verses",
      values: data,
    },
  });
}

/**
 * @deprecated Use readRecords from dynamicCrud.ts instead
 */
export function readVerses(book: string) {
  console.warn("readVerses is deprecated. Use readRecords from dynamicCrud.ts");
  sendToNative({
    type: "db",
    action: "read",
    payload: {
      table: "verses",
      where: "book = ?",
      args: [book],
    },
  });
}
