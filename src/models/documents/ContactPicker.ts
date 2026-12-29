import type { Option } from "@/shared/models/Option";

/** Select box that fills a group of fields from one saved contact. */
export interface ContactPicker {
  label: string;
  value: string;
  options: Option[];
  onChange: (contactId: string) => void;
}
