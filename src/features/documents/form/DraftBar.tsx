import { useLanguage } from "@/shared/i18n/languageContext";
import type { useDraftController } from "@/controllers/documents/useDraftController";
import { Button } from "@/shared/components/Button/Button";
import styles from "./DraftBar.module.css";

type Props = ReturnType<typeof useDraftController>["controls"] & { onDelete(): void };

export function DraftBar({ persistent, restored, error, canDelete, toggle, onDelete, cloud }: Props) {
  const { t } = useLanguage();
  const conflict = cloud?.phase === "conflict";
  const failed = cloud?.phase === "failed";
  const message = failed ? t("docs.form.draft.failed")
    : cloud?.phase === "saving" ? t("docs.form.draft.saving")
    : conflict && cloud.deleted ? t("docs.form.draft.deleted")
    : cloud?.choose ? t("docs.form.draft.differs")
    : cloud?.active ? t("docs.form.draft.synced")
    : restored ? t("docs.form.draft.restored") : "";

  return (
    <div className={styles.bar}>
      {!cloud?.active && (
        <label>
          <input type="checkbox" checked={persistent} onChange={toggle} />
          {t("docs.form.draft.keepLocal")}
        </label>
      )}
      {cloud && !cloud.choose && (
        <label>
          <input type="checkbox" checked={cloud.active} onChange={cloud.toggle}
            disabled={cloud.phase !== "ready"} />
          {t("docs.form.draft.syncAccount")}
        </label>
      )}
      <span role="status">{[error, message].filter(Boolean).join(" · ")}</span>
      {failed && <Button variant="quiet" onClick={cloud.retry}>{t("common.retry")}</Button>}
      {cloud?.choose && (
        <div className={styles.choices}>
          <Button variant="secondary" onClick={cloud.choose}>
            {cloud.deleted ? t("docs.form.draft.discard") : t("docs.form.draft.useAccount")}
          </Button>
          <Button variant="secondary" onClick={cloud.toggle}>{t("docs.form.draft.syncThis")}</Button>
        </div>
      )}
      {canDelete && !conflict && (
        <Button variant="quiet" icon="delete" onClick={() => {
          if (cloud?.active || window.confirm(t("docs.form.draft.confirmDelete"))) onDelete();
        }}>{cloud?.choose ? t("docs.form.draft.deleteLocal") : t("docs.form.draft.delete")}</Button>
      )}
    </div>
  );
}
