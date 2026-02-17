// import { useState } from "react";
// import { SchemaProvider } from "./context/SchemaContext";
// import { RecordsProvider } from "./context/RecordsContext";
// import { SchemaBuilder } from "./components/schema";
// import { RecordList } from "./components/records";
// import type { Table } from "./types/schema";
// import "./App.css";

// type View = "schema" | "records";

// function AppContent() {
//   const [view, setView] = useState<View>("schema");
//   const [selectedTable, setSelectedTable] = useState<Table | null>(null);

//   const handleViewRecords = (table: Table) => {
//     setSelectedTable(table);
//     setView("records");
//   };

//   const handleBackToSchema = () => {
//     setSelectedTable(null);
//     setView("schema");
//   };

//   return (
//     <div className="app">
//       {/* {view === "schema" && <SchemaBuilder onViewRecords={handleViewRecords} />} */}

//       {view === "records" && selectedTable && (
//         <RecordList table={selectedTable} onBack={handleBackToSchema} />
//       )}
//     </div>
//   );
// }

// function App() {
//   return (
//     <SchemaProvider>
//       <RecordsProvider>
//         <AppContent />
//       </RecordsProvider>
//     </SchemaProvider>
//   );
// }

// export default App;

import { RecordsProvider } from "./context/RecordsContext";
import { RecordList } from "./components/records";
import "./App.css";

function App() {
  return (
    <RecordsProvider>
      <div className="app">
        <RecordList />
      </div>
    </RecordsProvider>
  );
}

export default App;
