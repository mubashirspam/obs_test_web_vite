// Types for native bridge communication
export interface NativeCommand {
  type: "db";
  action:
    | "migrate"
    | "create"
    | "read"
    | "update"
    | "delete"
    | "fetchSchema"
    | "fetchRecords";
  payload: Record<string, unknown>;
}

export interface NativeResponse {
  callbackId: string;
  action: string;
  success: boolean;
  data?: unknown;
  error?: string;
}

// Callback registry for handling native responses
type ResponseCallback = (response: NativeResponse) => void;
const responseCallbacks: Map<string, ResponseCallback> = new Map();
const globalListeners: Set<ResponseCallback> = new Set();

// Generate unique callback ID
function generateCallbackId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Send command to native bridge
// export function sendToNative(
//   command: Omit<NativeCommand, "callbackId"> & { callbackId?: string },
// ) {
//   if ((window as any).DB) {
//     const callbackId = command.callbackId || generateCallbackId();
//     const fullCommand = { ...command, callbackId };
//     console.log("[Web→Native]", fullCommand);
//     (window as any).DB.postMessage(JSON.stringify(fullCommand));
//     return callbackId;
//   } else {
//     console.warn("Native bridge not available - running in web-only mode");
//     return null;
//   }
// }

export function sendToNative(
  command: Omit<NativeCommand, "callbackId"> & { callbackId?: string },
) {
  const table = command.payload?.table as string;
  const storageKey = `db_${table}`;

  // 🟢 If native bridge exists → use it
  if ((window as any).DB) {
    const callbackId = command.callbackId || generateCallbackId();
    const fullCommand = { ...command, callbackId };

    console.log("[Web→Native]", fullCommand);
    (window as any).DB.postMessage(JSON.stringify(fullCommand));

    return callbackId;
  }

  // 🔥 DEV FALLBACK (localStorage)
  console.warn("Using localStorage fallback DB");

  const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");

  if (command.action === "create") {
    const values = command.payload.values as Record<string, unknown>;
    existing.push({
      id: Date.now(),
      ...values,
    });
    localStorage.setItem(storageKey, JSON.stringify(existing));
  }

  if (command.action === "read") {
    setTimeout(() => {
      handleNativeMessage({
        data: JSON.stringify({
          callbackId: "mock",
          action: "read",
          success: true,
          data: existing,
        }),
      });
    }, 50);
  }

  return null;
}

// Register a callback for a specific request
export function onNativeResponse(
  callbackId: string,
  callback: ResponseCallback,
) {
  responseCallbacks.set(callbackId, callback);
}

// Register a global listener for all native responses
export function addNativeListener(callback: ResponseCallback) {
  globalListeners.add(callback);
  return () => globalListeners.delete(callback);
}

// Handle incoming messages from native
export function handleNativeMessage(event: MessageEvent | { data: string }) {
  try {
    const data =
      typeof event.data === "string" ? JSON.parse(event.data) : event.data;
    console.log("[Native→Web]", data);

    const response = data as NativeResponse;

    // Call specific callback if registered
    if (response.callbackId && responseCallbacks.has(response.callbackId)) {
      const callback = responseCallbacks.get(response.callbackId)!;
      callback(response);
      responseCallbacks.delete(response.callbackId);
    }

    // Notify all global listeners
    globalListeners.forEach((listener) => listener(response));
  } catch (e) {
    console.error("Failed to parse native message:", e);
  }
}

// Setup native bridge listener (call once at app startup)
export function setupNativeBridge() {
  // Handle messages via window.onNativeMessage (for Flutter WebView)
  (window as any).onNativeMessage = (message: string) => {
    handleNativeMessage({ data: message });
  };

  // Handle messages via postMessage (for iframe or other scenarios)
  window.addEventListener("message", (event) => {
    if (event.data && typeof event.data === "string") {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === "db") {
          handleNativeMessage(event);
        }
      } catch {
        // Not a JSON message, ignore
      }
    }
  });

  console.log("Native bridge listener initialized");
}

// Fetch existing schema from native SQLite
export function fetchSchemaFromNative(): string | null {
  return sendToNative({
    type: "db",
    action: "fetchSchema",
    payload: {},
  });
}

// Fetch records for a specific table from native SQLite
export function fetchRecordsFromNative(tableName: string): string | null {
  return sendToNative({
    type: "db",
    action: "fetchRecords",
    payload: { table: tableName },
  });
}
