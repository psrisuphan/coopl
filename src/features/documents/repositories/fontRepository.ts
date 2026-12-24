import formFontUrl from "@/shared/assets/fonts/THSarabunNew.ttf";
import { fetchBytes } from "@/shared/lib/fetchBytes";

/** The font written onto the forms. The stylesheet loads the same file. */
export function loadFormFont(): Promise<ArrayBuffer> {
  return fetchBytes(formFontUrl);
}
