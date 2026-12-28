import { useInternshipPromptController } from "@/controllers/account/useInternshipPromptController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { ProfileDialog } from "./ProfileDialog";
import styles from "./ProfileForm.module.css";

export function InternshipPrompt({ account }: { account: SignedInAccount }) {
  const { visible, editing, setEditing, dismiss } = useInternshipPromptController(account.profile);
  if (!visible) return null;

  return (
    <aside className={styles.prompt}>
      <p>กรอกข้อมูลบริษัทครั้งเดียว ระบบจะเติมให้ในเอกสารที่เกี่ยวข้อง</p>
      <Button variant="secondary" onClick={() => setEditing(true)}>เพิ่มข้อมูลบริษัท</Button>
      <Button variant="quiet" onClick={dismiss}>ไว้ทีหลัง</Button>
      {editing && <ProfileDialog account={account} focusCompany onClose={() => setEditing(false)} />}
    </aside>
  );
}
