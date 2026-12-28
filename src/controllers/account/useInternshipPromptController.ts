import { useState } from "react";
import { locallyDismissedPrompt } from "@/containers/account";
import type { Profile } from "@/models/account/Profile";

export function useInternshipPromptController(profile: Profile) {
  const [editing, setEditing] = useState<"company" | "schedule">();
  const [dismissed, setDismissed] = useState(() => locallyDismissedPrompt.load(profile.id));
  const needsCompany = !profile.companyTh && !profile.companyEn;
  const needsSchedule = !profile.workingDays;
  return {
    editing, setEditing, needsCompany, needsSchedule,
    visible: !dismissed && (needsCompany || needsSchedule),
    message: needsCompany && needsSchedule
      ? "เริ่มด้วยวันทำงานจันทร์–ศุกร์ เปลี่ยนวันทำงานหรือเพิ่มข้อมูลบริษัทเพื่อช่วยกรอกเอกสารได้ภายหลัง"
      : needsCompany
        ? "เพิ่มข้อมูลสถานประกอบการเพื่อช่วยกรอกเอกสารสหกิจศึกษา"
        : "ตอนนี้ใช้วันทำงานจันทร์–ศุกร์ เปลี่ยนได้เสมอในโปรไฟล์",
    dismiss() {
      setDismissed(true);
      locallyDismissedPrompt.save(profile.id);
    },
  };
}
