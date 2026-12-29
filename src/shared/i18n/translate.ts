import type { Language } from "./Language";
import { en } from "./messages/en";
import { th, type MessageKey } from "./messages/th";

export type MessageParams = Record<string, string | number>;

/** Fill in `{name}` placeholders of one message. */
export function translate(
  language: Language,
  key: MessageKey,
  params?: MessageParams,
): string {
  const messages = language === "en" ? en : th;
  const template = messages[key] ?? th[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  );
}

export type Translate = (key: MessageKey, params?: MessageParams) => string;
