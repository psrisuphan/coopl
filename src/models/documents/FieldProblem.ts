/** Why something the user entered was left off the document. */
export type FieldProblem =
  | "too-long"
  | "unsupported-character"
  | "end-before-start"
  | "unreadable-picture";

/** Problems, by field key. */
export type FieldProblems = Record<string, FieldProblem>;
