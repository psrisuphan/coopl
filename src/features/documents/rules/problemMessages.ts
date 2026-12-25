import type { FieldProblem } from "@/models/documents/FieldProblem";

/** What to tell the user about each problem. */
export const PROBLEM_MESSAGES: Record<FieldProblem, string> = {
  "too-long": "ข้อความยาวเกินช่องในฟอร์ม จึงยังไม่ถูกใส่ลงเอกสาร",
  "unsupported-character": "มีอักขระที่ฟอนต์ของเอกสารไม่รองรับ จึงยังไม่ถูกใส่ลงเอกสาร",
  "end-before-start": "สัปดาห์สิ้นสุดมาก่อนสัปดาห์เริ่มต้น จึงยังไม่ถูกใส่ลงเอกสาร",
  "unreadable-picture": "เปิดรูปนี้ไม่ได้ กรุณาใช้ไฟล์ PNG หรือ JPG",
};
