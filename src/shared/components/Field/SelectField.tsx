import type { Option } from "@/shared/models/Option";
import { LabelledControl } from "./LabelledControl";

interface SelectFieldProps {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  error?: string;
}

export function SelectField({ label, value, options, onChange, error }: SelectFieldProps) {
  return (
    <LabelledControl label={label} error={error}>
      {(controlProps) => (
        <select
          {...controlProps}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </LabelledControl>
  );
}
