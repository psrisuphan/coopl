import type { InkName } from "@/models/documents/InkName";
import type { Option } from "@/shared/models/Option";
import { INKS } from "../../rules/inks";

/** The pen colours as options of a control. */
export const INK_OPTIONS: Option<InkName>[] = (Object.keys(INKS) as InkName[]).map((ink) => ({
  value: ink,
  label: INKS[ink].label,
}));
