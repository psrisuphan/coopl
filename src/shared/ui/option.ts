/** One entry of a select or radio group. */
export interface Option<Value extends string = string> {
  value: Value;
  label: string;
}
