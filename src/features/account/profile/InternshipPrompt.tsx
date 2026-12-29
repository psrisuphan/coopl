import { useInternshipPromptController } from "@/controllers/account/useInternshipPromptController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ProfileDialog } from "./ProfileDialog";
import styles from "./ProfileForm.module.css";

export function InternshipPrompt({ account }: { account: SignedInAccount }) {
  const { visible, editing, setEditing, dismiss } = useInternshipPromptController(account.profile);
  const { t } = useLanguage();
  if (!visible) return null;

  return (
    <aside className={styles.prompt}>
      <p>{t("account.prompt.text")}</p>
      <Button variant="secondary" onClick={() => setEditing(true)}>{t("account.prompt.add")}</Button>
      <Button variant="quiet" onClick={dismiss}>{t("account.prompt.later")}</Button>
      {editing && <ProfileDialog account={account} focusCompany onClose={() => setEditing(false)} />}
    </aside>
  );
}
