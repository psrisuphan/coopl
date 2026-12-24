const BUDDHIST_ERA_OFFSET = 543;

const MONTH_NAMES = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

/** "2026-01-05" as "5 มกราคม 2569". Anything that is not a date gives "". */
export function formatThaiDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const monthName = MONTH_NAMES[(month ?? 0) - 1];
  if (!year || !monthName || !day) return "";
  return `${day} ${monthName} ${year + BUDDHIST_ERA_OFFSET}`;
}
