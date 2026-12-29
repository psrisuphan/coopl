import type { FormValues } from "@/models/documents/FormValues";
import type { FormLayout, PlacedText } from "@/models/documents/FormLayout";
import type { LogDetails, LogEdits, LogRecord, LogRow } from "@/models/documents/LogForm";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";
import { toBuddhistYear } from "@/shared/lib/thaiDate";
import { placeText } from "./placement";
import { isPrintable, normalizeText, textWidth } from "./textFitting";

/** Apply explicit edits only to rows still present in the current log. */
export function readLogDraft(values: FormValues, defaults: LogDetails, records: LogRecord[]) {
  const details = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof LogDetails)[]) {
    details[key] = values[key] ?? defaults[key];
  }
  const edits: LogEdits = {};
  for (const { day } of records) {
    for (const key of ["description", "issues", "hours"] as const) {
      const value = values[`${day}:${key}`];
      if (value !== undefined) (edits[day] ??= {})[key] = value;
    }
  }
  return { details, edits };
}

export function selectLogRows(
  records: LogRecord[], start: string, end: string, hours: string, edits: LogEdits,
): LogRow[] {
  return records
    .filter(({ day }) => (!start || day >= start) && (!end || day <= end))
    .sort((a, b) => a.day.localeCompare(b.day))
    .map(({ day, description, working, hours: dailyHours, issues }) => ({
      day, description,
      hours: working ? dailyHours ?? hours : "",
      issues: issues ?? "",
      ...edits[day],
    }));
}

// Table rules in PDF points, measured from the top of the prepared template.
const FIRST = [340.8, 405.1, 469.4, 533.7, 598];
const NEXT = [185.1, 264.7, 345, 425.2, 505.5, 601.7];
const SIZE = 14;
// At 14 pt, stacked Thai tone marks rise 11.7 pt and lower vowels drop 3.4 pt.
const LEADING = 17;
const FIRST_BASELINE = 14;
const BOTTOM_CLEARANCE = 6;

const words = Intl.Segmenter && new Intl.Segmenter("th", { granularity: "word" });
const clusters = Intl.Segmenter && new Intl.Segmenter("th", { granularity: "grapheme" });

/** Preserve paragraph breaks and never split a Thai combining mark from its base. */
function wrap(value: string, width: number): string[] {
  if (!value.trim()) return [];
  const lines: string[] = [];
  for (const paragraph of value.trim().split(/\r?\n/)) {
    let line = "";
    function append(part: string) {
      if (line && textWidth(line + part, SIZE) > width) {
        lines.push(line.trimEnd());
        line = "";
      }
      line += line ? part : part.trimStart();
    }
    const text = normalizeText(paragraph);
    if (words && clusters) {
      for (const { segment } of words.segment(text)) {
        if (textWidth(segment, SIZE) <= width) append(segment);
        else for (const chunk of clusters.segment(segment)) append(chunk.segment);
      }
    } else {
      // Older browsers lack Thai word segmentation. Keep marks with their base.
      for (const chunk of text.match(/.\p{M}*/gu) ?? []) append(chunk);
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

function dateText(day: string) {
  const [year, month, date] = day.split("-");
  return `${date}/${month}/${toBuddhistYear(Number(year))}`;
}

/** Four rows on the cover, then five per continuation sheet. Signatures stay blank. */
export function layoutLogForm(details: LogDetails, rows: LogRow[], language: Language = "th") {
  const texts: PlacedText[] = [];
  const templatePages: number[] = [];
  const layout: FormLayout = { texts, templatePages, pictures: [], problems: {} };
  const errors: string[] = [];
  const rowPages: number[] = [];
  let page = -1;
  let bounds = FIRST;
  let row = 0;

  function field(value: string, label: string, x0: number, x1: number, baseline: number) {
    const text = normalizeText(value);
    if (!text) return;
    const placed = placeText(text, { page, x0, x1, baseline }, "centre");
    if (!isPrintable(text)) errors.push(translate(language, "docs.logForm.unsupported", { label }));
    else if (!placed) errors.push(translate(language, "docs.logForm.tooLong", { label }));
    else texts.push(placed);
  }

  function addSheet() {
    page++;
    templatePages.push(page === 0 ? 0 : 1);
    bounds = page === 0 ? FIRST : NEXT;
    row = 0;
    const y = page === 0 ? 214 : 112;
    field(details.name, translate(language, "docs.log.name"), 116, 337, y);
    field(details.studentId, translate(language, "docs.log.studentId"), 424, 547, y);
    field(details.supervisor, translate(language, "docs.log.supervisor"), 192, 418, 730);
    field(details.position, translate(language, "docs.log.position"), 192, 418, 766);
    if (page === 0) {
      field(details.year, translate(language, "docs.log.year"), 464, 508, 118);
      field(details.workplace, translate(language, "docs.log.workplace"), 122, 547, 256);
    }
  }

  addSheet();
  rows.forEach(({ day, hours, description, issues }, index) => {
    const date = dateText(day);
    const work = wrap(description, 191);
    const solutions = wrap(issues, 114);
    if (![...work, ...solutions].every(isPrintable)) {
      errors.push(translate(language, "docs.logForm.badDate", { date }));
    }
    let offset = 0;
    do {
      if (row === bounds.length - 1) addSheet();
      const top = bounds[row]!;
      const bottom = bounds[row + 1]!;
      const centre = (top + bottom) / 2;
      const capacity = 1 + Math.floor((bottom - top - FIRST_BASELINE - BOTTOM_CLEARANCE) / LEADING);
      if (!offset) rowPages.push(page);
      field(String(index + 1), translate(language, "docs.log.order"), 59, 90, centre + 5);
      field(date, translate(language, "docs.log.date"), 94, 154, centre - 3);
      field(offset ? "(ต่อ)" : hours, translate(language, "docs.log.workHours", { date }), 94, 154, centre + 13);
      for (const [lines, x] of [[work, 161], [solutions, 364]] as const) {
        lines.slice(offset, offset + capacity).forEach((text, line) => {
          if (text) texts.push({ page, text, x, baseline: top + FIRST_BASELINE + line * LEADING, fontSize: SIZE });
        });
      }
      offset += capacity;
      row++;
    } while (offset < Math.max(work.length, solutions.length));
  });

  templatePages.forEach((_, index) => {
    texts.push({ page: index, x: 510, baseline: 805, fontSize: 13, text: `${index + 1} / ${templatePages.length}` });
  });
  return { layout, templatePages, rowPages, errors: [...new Set(errors)] };
}
