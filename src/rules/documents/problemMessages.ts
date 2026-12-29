import type { FieldProblem } from "@/models/documents/FieldProblem";
import type { Language } from "@/shared/i18n/Language";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { translate } from "@/shared/i18n/translate";

const PROBLEM_KEYS: Record<FieldProblem, MessageKey> = {
  "too-long": "docs.problem.tooLong",
  "unsupported-character": "docs.problem.unsupportedCharacter",
  "end-before-start": "docs.problem.endBeforeStart",
  "unreadable-picture": "docs.problem.unreadablePicture",
};

/** What to tell the user about each problem, in Thai. */
export const PROBLEM_MESSAGES = Object.fromEntries(
  Object.entries(PROBLEM_KEYS).map(([problem, key]) => [problem, translate("th", key)]),
) as Record<FieldProblem, string>;

/** What to tell the user about a problem, in the interface language. */
export function problemMessage(problem: FieldProblem, language: Language = "th"): string {
  return translate(language, PROBLEM_KEYS[problem]);
}
