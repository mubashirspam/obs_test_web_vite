// import { useState, useMemo } from "react";
// import type { Table, Column, RecordData } from "../../types/schema";
// import { useRecords } from "../../context/RecordsContext";
// import { Button, Input, Modal, ConfirmModal } from "../common";
// import "./RecordList.css";
// import { RecordForm } from "./RecordForm";

// interface RecordListProps {
//   table: Table;
//   onBack: () => void;
// }

// export function RecordList({ table, onBack }: RecordListProps) {
//   const { records, fetchRecords, deleteRecord, logs, clearLogs } = useRecords();
//   const [showCreate, setShowCreate] = useState(false);
//   const [editingRecord, setEditingRecord] = useState<RecordData | null>(null);
//   const [deleteId, setDeleteId] = useState<number | string | null>(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   const tableRecords = records[table.name] || [];

//   // Filter records based on search
//   const filteredRecords = useMemo(() => {
//     if (!searchTerm.trim()) return tableRecords;
//     const term = searchTerm.toLowerCase();
//     return tableRecords.filter((record) =>
//       Object.values(record).some((value) =>
//         String(value).toLowerCase().includes(term),
//       ),
//     );
//   }, [tableRecords, searchTerm]);

//   const handleDelete = () => {
//     if (deleteId !== null) {
//       deleteRecord(table.name, deleteId);
//       setDeleteId(null);
//     }
//   };

//   // Get display columns (exclude very long text)
//   const displayColumns = table.columns.slice(0, 6);

//   const formatValue = (value: unknown, column: Column): string => {
//     if (value === null || value === undefined) return "-";
//     if (column.type === "BOOLEAN") return value ? "✓" : "✗";
//     if (column.type === "DATETIME" && typeof value === "number") {
//       return new Date(value).toLocaleString();
//     }
//     const str = String(value);
//     return str.length > 50 ? str.substring(0, 50) + "..." : str;
//   };

//   return (
//     <div className="record-list">
//       <header className="record-header">
//         <div className="record-title">
//           <Button variant="ghost" size="small" onClick={onBack}>
//             ← Back
//           </Button>
//           <h2>📋 {table.name}</h2>
//           <span className="record-count">{tableRecords.length} records</span>
//         </div>
//         <div className="record-actions">
//           <Input
//             placeholder="Search records..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="search-input"
//           />
//           <Button
//             variant="ghost"
//             size="small"
//             onClick={() => fetchRecords(table.name)}
//           >
//             🔄 Refresh
//           </Button>
//           <Button
//             variant="primary"
//             size="small"
//             onClick={() => setShowCreate(true)}
//           >
//             ➕ Add Record
//           </Button>
//         </div>
//       </header>

//       {filteredRecords.length === 0 ? (
//         <div className="empty-records">
//           <div className="empty-icon">📭</div>
//           <h3>No Records</h3>
//           <p>
//             {searchTerm
//               ? "No records match your search."
//               : "This table is empty. Add your first record."}
//           </p>
//           {!searchTerm && (
//             <Button variant="primary" onClick={() => setShowCreate(true)}>
//               Add Record
//             </Button>
//           )}
//         </div>
//       ) : (
//         <div className="records-table-wrapper">
//           <table className="records-table">
//             <thead>
//               <tr>
//                 {displayColumns.map((col) => (
//                   <th key={col.id}>
//                     {col.isPrimaryKey && <span className="key-icon">🔑</span>}
//                     {col.name}
//                     <span className="col-type">{col.type}</span>
//                   </th>
//                 ))}
//                 <th className="actions-col">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredRecords.map((record, idx) => (
//                 <tr key={(record.id as string) || idx}>
//                   {displayColumns.map((col) => (
//                     <td
//                       key={col.id}
//                       className={col.isPrimaryKey ? "primary-cell" : ""}
//                     >
//                       {formatValue(record[col.name], col)}
//                     </td>
//                   ))}
//                   <td className="actions-cell">
//                     <button
//                       className="action-btn edit"
//                       onClick={() => setEditingRecord(record)}
//                       title="Edit"
//                     >
//                       ✏️
//                     </button>
//                     <button
//                       className="action-btn delete"
//                       onClick={() => setDeleteId(record.id as number | string)}
//                       title="Delete"
//                     >
//                       🗑️
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       <div className="record-log">
//         <div className="log-header">
//           <span>📋 CRUD Log</span>
//           <button className="log-btn" onClick={clearLogs}>
//             Clear
//           </button>
//         </div>
//         <div className="log-content">
//           {logs.length === 0 ? (
//             <p className="log-empty">No operations yet...</p>
//           ) : (
//             logs.map((log, i) => (
//               <div key={i} className="log-entry">
//                 {log}
//               </div>
//             ))
//           )}
//         </div>
//       </div>

//       {/* Create/Edit Modal */}
//       <Modal
//         isOpen={showCreate || editingRecord !== null}
//         onClose={() => {
//           setShowCreate(false);
//           setEditingRecord(null);
//         }}
//         title={editingRecord ? "Edit Record" : "Create Record"}
//         size="medium"
//       >
//         <RecordForm
//           table={table}
//           record={editingRecord}
//           onClose={() => {
//             setShowCreate(false);
//             setEditingRecord(null);
//           }}
//         />
//       </Modal>

//       {/* Delete Confirm */}
//       <ConfirmModal
//         isOpen={deleteId !== null}
//         onClose={() => setDeleteId(null)}
//         onConfirm={handleDelete}
//         title="Delete Record"
//         message="Are you sure you want to delete this record? This action cannot be undone."
//         confirmText="Delete"
//       />
//     </div>
//   );
// }

import { useState, useMemo, useEffect } from "react";
import { useRecords } from "../../context/RecordsContext";
import { Button, Input, Modal, ConfirmModal } from "../common";
import { RecordForm } from "./RecordForm";
import "./RecordList.css";

const TABLE_NAME = "records";

export function RecordList() {
  const { records, fetchRecords, deleteRecord, logs, clearLogs } = useRecords();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tableRecords = records[TABLE_NAME] || [];

  const [showCreate, setShowCreate] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchRecords(TABLE_NAME);
  }, [fetchRecords]);

  const filteredRecords = useMemo(() => {
    if (!searchTerm.trim()) return tableRecords;

    const term = searchTerm.toLowerCase();
    return tableRecords.filter((record) =>
      Object.values(record).some((value) =>
        String(value).toLowerCase().includes(term),
      ),
    );
  }, [tableRecords, searchTerm]);

  const handleDelete = () => {
    if (deleteId !== null) {
      deleteRecord(TABLE_NAME, deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div className="record-list">
      <header className="record-header">
        <div className="record-title">
          <h2>📋 Records</h2>
          <span className="record-count">{tableRecords.length} records</span>
        </div>

        <div className="record-actions">
          <Input
            placeholder="Search records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <Button
            variant="ghost"
            size="small"
            onClick={() => fetchRecords(TABLE_NAME)}
          >
            🔄 Refresh
          </Button>

          <Button
            variant="primary"
            size="small"
            onClick={() => setShowCreate(true)}
          >
            ➕ Add Record
          </Button>
        </div>
      </header>

      <div className="records-table-wrapper">
        <table className="records-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Age</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map((record: any) => (
              <tr key={record.id}>
                <td className="primary-cell">{record.id}</td>
                <td>{record.name}</td>
                <td>{record.email}</td>
                <td>{record.age}</td>
                <td className="actions-cell">
                  <button
                    className="action-btn"
                    onClick={() => setEditingRecord(record)}
                  >
                    ✏️
                  </button>
                  <button
                    className="action-btn delete"
                    onClick={() => setDeleteId(record.id)}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Logs */}
      <div className="record-log">
        <div className="log-header">
          <span>📋 CRUD Log</span>
          <button className="log-btn" onClick={clearLogs}>
            Clear
          </button>
        </div>
        <div className="log-content">
          {logs.map((log, i) => (
            <div key={i} className="log-entry">
              {log}
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showCreate || editingRecord !== null}
        onClose={() => {
          setShowCreate(false);
          setEditingRecord(null);
        }}
        title={editingRecord ? "Edit Record" : "Create Record"}
        size="medium"
      >
        <RecordForm
          record={editingRecord}
          onClose={() => {
            setShowCreate(false);
            setEditingRecord(null);
          }}
        />
      </Modal>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Record"
        message="Are you sure you want to delete this record?"
        confirmText="Delete"
      />
    </div>
  );
}
