import { useId } from "react";
import type { Option } from "@/shared/models/Option";
import styles from "./RadioList.module.css";

interface RadioListProps {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}

/** Radio buttons below each other, for longer options. */
export function RadioList({ label, value, options, onChange }: RadioListProps) {
  const name = useId();

  return (
    <fieldset className={styles.list}>
      <legend>{label}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
