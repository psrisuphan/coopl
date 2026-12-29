import policy from "@/data/account/policy.json";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./PolicyDialog.module.css";

interface PolicyDialogProps {
  onClose: () => void;
  /** Left out when the user has already agreed. */
  onAccept?: () => void;
}

export function PolicyDialog({ onClose, onAccept }: PolicyDialogProps) {
  const { language, t } = useLanguage();
  const content = language === "en" ? policy.en : policy;
  return (
    <Dialog title={t("account.policy.title")} onClose={onClose}>
      <div className={styles.policy}>
        {content.sections.map(({ title, items }) => (
          <section key={title}>
            <h3>{title}</h3>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <p>{content.note}</p>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          {t("common.close")}
        </Button>
        {onAccept && (
          <Button icon="check" onClick={onAccept}>
            {t("account.policy.accept")}
          </Button>
        )}
      </div>
    </Dialog>
  );
}
