// Legacy migration file - kept for reference
// Use migrationGenerator.ts and SchemaContext for dynamic migrations

import { sendToNative } from "./commands";

/**
 * @deprecated Use runMigration from migrationGenerator.ts instead
 */
export function migrateV1() {
  console.warn(
    "migrateV1 is deprecated. Use runMigration from migrationGenerator.ts",
  );
  sendToNative({
    type: "db",
    action: "migrate",
    payload: {
      version: 1,
      tables: [],
    },
  });
}
