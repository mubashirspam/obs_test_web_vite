// import React, { useState, useEffect } from "react";
// import type { Table, Column, RecordData } from "../../types/schema";
// import { useRecords } from "../../context/RecordsContext";
// import { Button, Input, Textarea, Select } from "../common";
// import "./RecordForm.css";

// interface RecordFormProps {
//   table: Table;
//   record?: RecordData | null;
//   onClose: () => void;
// }

// export function RecordForm({ table, record, onClose }: RecordFormProps) {
//   const { createRecord, updateRecord } = useRecords();
//   const isEditing = record !== null && record !== undefined;

//   // Initialize form values
//   const [values, setValues] = useState<RecordData>({});

//   useEffect(() => {
//     if (record) {
//       setValues(record);
//     } else {
//       // Set default values for new record
//       const defaults: RecordData = {};
//       table.columns.forEach((col) => {
//         if (!col.isPrimaryKey) {
//           if (col.defaultValue !== undefined) {
//             defaults[col.name] = col.defaultValue;
//           } else if (col.type === "BOOLEAN") {
//             defaults[col.name] = false;
//           } else if (col.type === "INTEGER" || col.type === "REAL") {
//             defaults[col.name] = "";
//           } else {
//             defaults[col.name] = "";
//           }
//         }
//       });
//       setValues(defaults);
//     }
//   }, [record, table.columns]);

//   const handleChange = (columnName: string, value: unknown) => {
//     setValues((prev) => ({ ...prev, [columnName]: value }));
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     // Clean up values - convert empty strings to null for nullable columns
//     const cleanValues: RecordData = {};
//     table.columns.forEach((col) => {
//       if (!col.isPrimaryKey || isEditing) {
//         let val = values[col.name];

//         // Type conversions
//         if (col.type === "INTEGER" && typeof val === "string") {
//           val = val === "" ? null : parseInt(val, 10);
//         } else if (col.type === "REAL" && typeof val === "string") {
//           val = val === "" ? null : parseFloat(val);
//         } else if (col.type === "BOOLEAN") {
//           val = Boolean(val);
//         }

//         // Handle nullable
//         if (val === "" && col.isNullable) {
//           val = null;
//         }

//         cleanValues[col.name] = val;
//       }
//     });

//     if (isEditing && record?.id) {
//       updateRecord(table.name, record.id as number | string, cleanValues);
//     } else {
//       // Auto-generate ID for new records
//       cleanValues.id = Date.now();
//       createRecord(table.name, cleanValues);
//     }

//     onClose();
//   };

//   const renderField = (column: Column) => {
//     // Skip primary key for new records
//     if (column.isPrimaryKey && !isEditing) return null;

//     // Primary key is read-only in edit mode
//     if (column.isPrimaryKey && isEditing) {
//       return (
//         <div key={column.id} className="form-field">
//           <label className="field-label">
//             🔑 {column.name}
//             <span className="field-type">{column.type}</span>
//           </label>
//           <Input value={String(values[column.name] || "")} disabled fullWidth />
//         </div>
//       );
//     }

//     const value = values[column.name];

//     switch (column.type) {
//       case "BOOLEAN":
//         return (
//           <div key={column.id} className="form-field">
//             <label className="checkbox-field">
//               <input
//                 type="checkbox"
//                 checked={Boolean(value)}
//                 onChange={(e) => handleChange(column.name, e.target.checked)}
//               />
//               <span>{column.name}</span>
//               <span className="field-type">{column.type}</span>
//             </label>
//           </div>
//         );

//       case "INTEGER":
//       case "REAL":
//         return (
//           <div key={column.id} className="form-field">
//             <label className="field-label">
//               {column.foreignKey && "🔗 "}
//               {column.name}
//               <span className="field-type">{column.type}</span>
//               {!column.isNullable && <span className="required">*</span>}
//             </label>
//             <Input
//               type="number"
//               step={column.type === "REAL" ? "0.01" : "1"}
//               value={String(value ?? "")}
//               onChange={(e) => handleChange(column.name, e.target.value)}
//               placeholder={
//                 column.foreignKey
//                   ? `${column.foreignKey.table}.${column.foreignKey.column}`
//                   : undefined
//               }
//               required={!column.isNullable}
//               fullWidth
//             />
//             {column.foreignKey && (
//               <span className="field-hint">
//                 References {column.foreignKey.table}.{column.foreignKey.column}
//               </span>
//             )}
//           </div>
//         );

//       case "DATETIME":
//         return (
//           <div key={column.id} className="form-field">
//             <label className="field-label">
//               {column.name}
//               <span className="field-type">{column.type}</span>
//               {!column.isNullable && <span className="required">*</span>}
//             </label>
//             <Input
//               type="datetime-local"
//               value={String(value ?? "")}
//               onChange={(e) => handleChange(column.name, e.target.value)}
//               required={!column.isNullable}
//               fullWidth
//             />
//           </div>
//         );

//       case "BLOB":
//       case "TEXT":
//       default:
//         // Use textarea for TEXT that might be long
//         const isLongText =
//           column.type === "TEXT" &&
//           (column.name.includes("description") ||
//             column.name.includes("content") ||
//             column.name.includes("text") ||
//             column.name.includes("body"));

//         if (isLongText) {
//           return (
//             <div key={column.id} className="form-field form-field-full">
//               <label className="field-label">
//                 {column.name}
//                 <span className="field-type">{column.type}</span>
//                 {!column.isNullable && <span className="required">*</span>}
//               </label>
//               <Textarea
//                 value={String(value ?? "")}
//                 onChange={(e) => handleChange(column.name, e.target.value)}
//                 required={!column.isNullable}
//                 fullWidth
//                 rows={4}
//               />
//             </div>
//           );
//         }

//         return (
//           <div key={column.id} className="form-field">
//             <label className="field-label">
//               {column.name}
//               <span className="field-type">{column.type}</span>
//               {!column.isNullable && <span className="required">*</span>}
//             </label>
//             <Input
//               type="text"
//               value={String(value ?? "")}
//               onChange={(e) => handleChange(column.name, e.target.value)}
//               required={!column.isNullable}
//               fullWidth
//             />
//           </div>
//         );
//     }
//   };

//   return (
//     <form className="record-form" onSubmit={handleSubmit}>
//       <div className="form-grid">{table.columns.map(renderField)}</div>

//       <div className="form-actions">
//         <Button type="button" variant="ghost" onClick={onClose}>
//           Cancel
//         </Button>
//         <Button type="submit" variant="primary">
//           {isEditing ? "Update Record" : "Create Record"}
//         </Button>
//       </div>
//     </form>
//   );
// }

import React, { useState, useEffect } from "react";
import { useRecords } from "../../context/RecordsContext";
import { Button, Input } from "../common";
import "./RecordForm.css";

interface RecordFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  record?: any;
  onClose: () => void;
}

const TABLE_NAME = "records";

export function RecordForm({ record, onClose }: RecordFormProps) {
  const { createRecord, updateRecord } = useRecords();
  const isEditing = !!record;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");

  useEffect(() => {
    if (record) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(record.name || "");
      setEmail(record.email || "");
      setAge(record.age?.toString() || "");
    }
  }, [record]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const values = {
      name,
      email,
      age: age ? parseInt(age) : null,
      createdAt: Date.now(),
    };

    if (isEditing) {
      updateRecord(TABLE_NAME, record.id, values);
    } else {
      createRecord(TABLE_NAME, {
        ...values,
        id: Date.now(),
      });
    }

    onClose();
  };

  return (
    <form className="record-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-field">
          <label>Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
          />
        </div>

        <div className="form-field">
          <label>Email</label>
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
          />
        </div>

        <div className="form-field">
          <label>Age</label>
          <Input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            fullWidth
          />
        </div>
      </div>

      <div className="form-actions">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEditing ? "Update Record" : "Create Record"}
        </Button>
      </div>
    </form>
  );
}
