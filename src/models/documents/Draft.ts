import type { FormValues } from "./FormValues";
import type { InkName } from "./InkName";

/** An unfinished form. */
export interface Draft {
  values: FormValues;
  ink: InkName;
}
