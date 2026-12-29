import type { DocumentInfo } from "@/models/documents/DocumentInfo";
import type { Field } from "@/models/documents/Field";
import type { FieldOption } from "@/models/documents/FieldOption";
import type { Section } from "@/models/documents/Section";
import type { Language } from "@/shared/i18n/Language";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { translate } from "@/shared/i18n/translate";

const STAGE_KEYS: Record<string, MessageKey> = {
  "ก่อนเริ่มฝึกงาน": "docs.stage.before",
  "เริ่มฝึกงาน": "docs.stage.start",
  "ระหว่างฝึกงาน": "docs.stage.during",
  "สิ้นสุดการฝึกงาน": "docs.stage.end",
};

/** Title of a document for the interface. Printed documents keep the Thai title. */
export function documentTitle(
  document: Pick<DocumentInfo, "title" | "titleEn">,
  language: Language = "th",
): string {
  return language === "en" ? document.titleEn ?? document.title : document.title;
}

export function documentStage(document: Pick<DocumentInfo, "stage" | "stageEn">, language: Language = "th"): string {
  if (language === "en" && document.stageEn) return document.stageEn;
  return stageLabel(document.stage, language);
}

export function stageLabel(stage: string, language: Language = "th"): string {
  const key = STAGE_KEYS[stage];
  return key ? translate(language, key) : stage;
}

export function sectionTitle(section: Pick<Section, "title" | "titleEn">, language: Language = "th"): string {
  return language === "en" ? section.titleEn ?? section.title : section.title;
}

export function fieldLabel(field: Pick<Field, "label" | "labelEn">, language: Language = "th"): string {
  return language === "en" ? field.labelEn ?? field.label : field.label;
}

export function optionLabel(option: Pick<FieldOption, "label" | "labelEn">, language: Language = "th"): string {
  return language === "en" ? option.labelEn ?? option.label : option.label;
}

/** A copy of a field whose label and choices are in the interface language. */
export function localizeField(field: Field, language: Language): Field {
  return {
    ...field,
    label: fieldLabel(field, language),
    options: field.options?.map((option) => ({ ...option, label: optionLabel(option, language) })),
  };
}
