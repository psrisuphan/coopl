/** A copy of the record without one key. */
export function withoutKey<Value>(record: Record<string, Value>, key: string) {
  return Object.fromEntries(Object.entries(record).filter(([candidate]) => candidate !== key));
}
