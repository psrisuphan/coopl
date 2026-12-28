import { type ReactNode, useId } from "react";
import { Icon } from "../Icon/Icon";
import styles from "./Dialog.module.css";
import { useDialog } from "./useDialog";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  busy?: boolean;
}

/** A window over the page. Escape and the close button dismiss it. */
export function Dialog({ title, onClose, children, busy = false }: DialogProps) {
  const dialogRef = useDialog();
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => { if (busy) event.preventDefault(); }}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label="ปิด" disabled={busy} onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
