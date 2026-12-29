import type { InkName } from "@/models/documents/InkName";
import { INKS, inkLabel } from "@/rules/documents/inks";
import type { Language } from "@/shared/i18n/Language";
import type { Option } from "@/shared/models/Option";

/** The pen colours as options of a control, in the interface language. */
export function inkOptions(language: Language): Option<InkName>[] {
  return (Object.keys(INKS) as InkName[]).map((ink) => ({
    value: ink,
    label: inkLabel(ink, language),
  }));
}
