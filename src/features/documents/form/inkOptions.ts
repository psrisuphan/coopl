import type { InkName } from "@/models/documents/InkName";
import { INKS } from "@/rules/documents/inks";
import type { Option } from "@/shared/models/Option";

/** The pen colours as options of a control. */
export const INK_OPTIONS: Option<InkName>[] = (Object.keys(INKS) as InkName[]).map((ink) => ({
  value: ink,
  label: INKS[ink].label,
}));
