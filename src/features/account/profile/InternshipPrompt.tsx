import { useInternshipPromptController } from "@/controllers/account/useInternshipPromptController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { ProfileDialog } from "./ProfileDialog";
import styles from "./ProfileForm.module.css";

export function InternshipPrompt({ account }: { account: SignedInAccount }) {
  const prompt = useInternshipPromptController(account.profile);
  if (!prompt.visible) return null;
  const { editing, setEditing, needsCompany, needsSchedule, dismiss } = prompt;

  return (
    <aside className={styles.prompt}>
      <p>{prompt.message}</p>
      {needsCompany && (
        <Button variant="secondary" onClick={() => setEditing("company")}>เพิ่มข้อมูลบริษัท</Button>
      )}
      {needsSchedule && (
        <Button variant="secondary" onClick={() => setEditing("schedule")}>กำหนดวันทำงาน</Button>
      )}
      <Button variant="quiet" onClick={dismiss}>ไว้ทีหลัง</Button>
      {editing && (
        <ProfileDialog account={account} focusSection={editing} onClose={() => setEditing(undefined)} />
      )}
    </aside>
  );
}
