const BYTE_ORDER_MARK = "\uFEFF";
const LINE_END = "\r\n";

function encodeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

/** CSV text with a BOM and CRLF endings, readable by Excel and our importer. */
export function encodeCsv(rows: readonly (readonly string[])[]): string {
  return BYTE_ORDER_MARK + rows.map((row) => row.map(encodeCell).join(",") + LINE_END).join("");
}

/** Parse RFC 4180 CSV, including quoted commas, quotes and newlines. */
export function decodeCsv(text: string): string[][] | null {
  const source = text.startsWith(BYTE_ORDER_MARK) ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let afterQuote = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]!;

    if (inQuotes) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
          afterQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (afterQuote) {
      if (character === ",") {
        row.push(field);
        field = "";
        afterQuote = false;
        continue;
      }
      if (character === "\r" || character === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        afterQuote = false;
        if (character === "\r" && source[index + 1] === "\n") index += 1;
        continue;
      }
      return null;
    }

    if (character === '"') {
      if (field.length) return null;
      inQuotes = true;
      continue;
    }
    if (character === ",") {
      row.push(field);
      field = "";
      continue;
    }
    if (character === "\r" || character === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      continue;
    }
    field += character;
  }

  if (inQuotes) return null;
  if (afterQuote || field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
