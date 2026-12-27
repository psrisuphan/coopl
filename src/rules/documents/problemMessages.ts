import type { FieldProblem } from "@/models/documents/FieldProblem";

/** What to tell the user about each problem. */
export const PROBLEM_MESSAGES: Record<FieldProblem, string> = {
  "too-long": "ข้อความยาวเกินช่อง ลองย่อให้สั้นลง",
  "unsupported-character": "ฟอนต์นี้ไม่รองรับอักขระบางตัว ลองใช้ตัวอักษรอื่นแทน",
  "end-before-start": "สัปดาห์สิ้นสุดอยู่ก่อนสัปดาห์เริ่มต้น ลองตรวจสอบอีกครั้ง",
  "unreadable-picture": "เปิดรูปนี้ไม่ได้ กรุณาใช้ไฟล์ PNG หรือ JPG",
};
