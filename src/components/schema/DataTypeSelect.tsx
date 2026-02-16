import React from "react";
import { DATA_TYPES } from "../../types/schema";
import type { DataType } from "../../types/schema";
import { Select } from "../common";

interface DataTypeSelectProps {
  value: DataType;
  onChange: (type: DataType) => void;
  label?: string;
}

const TYPE_OPTIONS = DATA_TYPES.map((type) => ({
  value: type,
  label: type,
}));

export function DataTypeSelect({
  value,
  onChange,
  label,
}: DataTypeSelectProps) {
  return (
    <Select
      label={label}
      value={value}
      options={TYPE_OPTIONS}
      onChange={(val) => onChange(val as DataType)}
    />
  );
}
