import type { InkName } from "@/models/documents/InkName";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import { useLanguage } from "@/shared/i18n/languageContext";
import { inkOptions } from "./inkOptions";

interface InkPickerProps {
  label: string;
  isLabelVisible?: boolean;
  value: InkName;
  onChange: (ink: InkName) => void;
}

export function InkPicker({ label, isLabelVisible, value, onChange }: InkPickerProps) {
  const { language } = useLanguage();
  return (
    <SegmentedControl
      label={label}
      isLabelVisible={isLabelVisible}
      value={value}
      options={inkOptions(language)}
      onChange={onChange}
    />
  );
}
