export const STATUSES = {
  pending: "ยังไม่ได้กรอก",
  editing: "กำลังกรอก",
  signature: "รอลงนาม",
  submitted: "ส่งแล้ว",
};

export interface Submission {
  status: keyof typeof STATUSES;
  deadline: string;
}
