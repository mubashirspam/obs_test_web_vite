// ═══════════════════════════════════════════════════════════════
// Seed Schema — Auto-creates categories & items tables
// ═══════════════════════════════════════════════════════════════

import { sendToNative } from "./commands";

/**
 * Run the seed migration to create the categories and items tables.
 * Called once on app startup. The Flutter side should handle
 * "CREATE TABLE IF NOT EXISTS" so this is idempotent.
 */
export function runSeedMigration(): void {
  sendToNative({
    type: "db",
    action: "migrate",
    payload: {
      version: 1,
      tables: [
        {
          name: "categories",
          columns: {
            id: "INTEGER PRIMARY KEY",
            name: "TEXT NOT NULL",
            description: "TEXT",
            icon: "TEXT",
            color: "TEXT",
            created_at: "TEXT DEFAULT (datetime('now'))",
            updated_at: "TEXT DEFAULT (datetime('now'))",
          },
        },
        {
          name: "items",
          columns: {
            id: "INTEGER PRIMARY KEY",
            category_id: "INTEGER NOT NULL REFERENCES categories(id)",
            name: "TEXT NOT NULL",
            description: "TEXT",
            origin: "TEXT",
            season: "TEXT",
            price_per_kg: "REAL DEFAULT 0",
            is_available: "INTEGER DEFAULT 1",
            image_url: "TEXT",
            created_at: "TEXT DEFAULT (datetime('now'))",
            updated_at: "TEXT DEFAULT (datetime('now'))",
          },
        },
      ],
    },
  });

  console.log("[SeedSchema] Migration sent for categories + items tables");
}
