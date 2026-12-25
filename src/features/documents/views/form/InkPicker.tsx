import type { InkName } from "@/models/documents/InkName";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import { INK_OPTIONS } from "./inkOptions";

interface InkPickerProps {
  label: string;
  isLabelVisible?: boolean;
  value: InkName;
  onChange: (ink: InkName) => void;
}

export function InkPicker({ label, isLabelVisible, value, onChange }: InkPickerProps) {
  return (
    <SegmentedControl
      label={label}
      isLabelVisible={isLabelVisible}
      value={value}
      options={INK_OPTIONS}
      onChange={onChange}
    />
  );
}
