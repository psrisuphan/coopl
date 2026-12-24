import { FieldGroup } from "@/shared/ui/FieldGroup";
import { INKS, type InkName } from "../domain/inks";
import styles from "./InkPicker.module.css";

interface InkPickerProps {
  value: InkName;
  onChange: (ink: InkName) => void;
}

export function InkPicker({ value, onChange }: InkPickerProps) {
  const inkNames = Object.keys(INKS) as InkName[];

  return (
    <FieldGroup title="สีตัวอักษรในเอกสาร">
      <div className={styles.options}>
        {inkNames.map((ink) => (
          <label key={ink} className={styles.option}>
            <input
              type="radio"
              name="ink"
              checked={ink === value}
              onChange={() => onChange(ink)}
            />
            {INKS[ink].label}
          </label>
        ))}
      </div>
    </FieldGroup>
  );
}
