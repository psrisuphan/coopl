import { useCompanyPromptController } from "@/controllers/account/useCompanyPromptController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { ProfileDialog } from "./ProfileDialog";
import styles from "./ProfileForm.module.css";

export function CompanyPrompt({ account }: { account: SignedInAccount }) {
  const { profile } = account;
  const { editing, setEditing, dismissed, dismiss } = useCompanyPromptController(profile.id);
  if (dismissed || profile.companyTh || profile.companyEn) return null;
  return (
    <aside className={styles.prompt}>
      <p>เพิ่มข้อมูลสถานประกอบการครั้งเดียว เพื่อช่วยกรอกเอกสารสหกิจศึกษา</p>
      <Button variant="secondary" onClick={() => setEditing(true)}>เพิ่มข้อมูล</Button>
      <Button variant="quiet" onClick={dismiss}>ไว้ทีหลัง</Button>
      {editing && <ProfileDialog key={account.profile.id} focusCompany account={account} onClose={() => setEditing(false)} />}
    </aside>
  );
}
