import type { IconName } from "./IconName";

/** One entry of a select or segmented control. */
export interface Option<Value extends string = string> {
  value: Value;
  label: string;
  icon?: IconName;
}
