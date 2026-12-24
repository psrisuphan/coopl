import { RadioGroup } from "@/shared/ui/RadioGroup";
import { INKS, type InkName } from "../domain/inks";

const INK_OPTIONS = (Object.keys(INKS) as InkName[]).map((ink) => ({
  value: ink,
  label: INKS[ink].label,
}));

interface InkPickerProps {
  label: string;
  value: InkName;
  onChange: (ink: InkName) => void;
}

export function InkPicker({ label, value, onChange }: InkPickerProps) {
  return <RadioGroup label={label} value={value} options={INK_OPTIONS} onChange={onChange} />;
}
