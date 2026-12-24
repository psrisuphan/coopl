import { type ReactNode, useId } from "react";
import { Icon } from "../Icon/Icon";
import styles from "./Dialog.module.css";
import { useDialog } from "./useDialog";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A window over the page. Escape and the close button dismiss it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const dialogRef = useDialog();
  const titleId = useId();

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onClose={onClose}>
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label="ปิด" onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
