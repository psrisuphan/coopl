import { useId } from "react";
import type { Option } from "@/shared/models/Option";
import { Icon } from "../Icon/Icon";
import styles from "./SegmentedControl.module.css";

interface SegmentedControlProps<Value extends string> {
  label: string;
  /** Also show the label above the control. */
  isLabelVisible?: boolean;
  value: string;
  options: Option<Value>[];
  onChange: (value: Value) => void;
}

/** Radio buttons that look like one switch, for a few short options. */
export function SegmentedControl<Value extends string>(props: SegmentedControlProps<Value>) {
  const { label, isLabelVisible = false, value, options, onChange } = props;
  const name = useId();

  return (
    <fieldset className={styles.control} aria-label={label}>
      {isLabelVisible && <legend>{label}</legend>}
      <div className={styles.track}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.icon && <Icon name={option.icon} />}
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
