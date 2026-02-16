export type DbCommand =
  | { type: "db"; action: "migrate"; payload: MigrationPayload }
  | { type: "db"; action: "create"; payload: InsertPayload }
  | { type: "db"; action: "read"; payload: ReadPayload }
  | { type: "db"; action: "update"; payload: UpdatePayload }
  | { type: "db"; action: "delete"; payload: DeletePayload };

export interface MigrationPayload {
  version: number;
  tables: {
    name: string;
    columns: Record<string, string>;
  }[];
}

export interface InsertPayload {
  table: string;
  values: Record<string, unknown>;
}

export interface ReadPayload {
  table: string;
  where?: string;
  args?: unknown[];
}

export interface UpdatePayload {
  table: string;
  values: Record<string, unknown>;
  where?: string;
  args?: unknown[];
}

export interface DeletePayload {
  table: string;
  where?: string;
  args?: unknown[];
}
