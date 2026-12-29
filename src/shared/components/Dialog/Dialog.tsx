import { type ReactNode, useId } from "react";
import { useLanguage } from "@/shared/i18n/languageContext";
import { Icon } from "../Icon/Icon";
import styles from "./Dialog.module.css";
import { useDialog } from "./useDialog";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  busy?: boolean;
  /** Keeps the dialog open on Escape so the parent can ask before discarding edits. */
  confirmClose?: boolean;
  /** Uses the wider, fixed-height layout for sectioned editors. */
  wide?: boolean;
}

/** A window over the page. Escape, its close button and a click outside dismiss it. */
export function Dialog({ title, onClose, children, busy = false, confirmClose = false, wide = false }: DialogProps) {
  const dialog = useDialog({ busy, onClose });
  const titleId = useId();
  const { t } = useLanguage();

  return (
    <dialog
      ref={dialog.dialogRef}
      className={`${styles.dialog} ${wide ? styles.wide : ""}`}
      aria-labelledby={titleId}
      onClose={(event) => {
        // Some browsers close a native dialog on Escape even after cancel is prevented.
        // Reopen it until the parent has actually decided to unmount the dialog.
        if (busy || confirmClose) event.currentTarget.showModal();
        onClose();
      }}
      onClick={dialog.onClick}
      onCancel={(event) => {
        if (busy) {
          event.preventDefault();
        } else if (confirmClose) {
          event.preventDefault();
          onClose();
        }
      }}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label={t("common.close")} disabled={busy} onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
