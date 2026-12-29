import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./ConfirmDialog.module.css";

export interface ConfirmDialogProps {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}

/** A small window that asks before a risky action. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useLanguage();
  return (
    <Dialog title={title ?? t("common.confirm")} onClose={onCancel}>
      <div className={styles.body}>
        <p>{message}</p>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel ?? t("common.cancel")}
          </Button>
          <Button variant={tone} onClick={onConfirm}>
            {confirmLabel ?? t("common.confirm")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
