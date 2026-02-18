import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { setupNativeBridge } from "./db/commands";
import { runSeedMigration } from "./db/seedSchema";

// Initialize native bridge for communication with Flutter/native
setupNativeBridge();

// Auto-create categories + items tables (idempotent)
runSeedMigration();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
