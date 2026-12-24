import type { ReactNode } from "react";
import styles from "./Panel.module.css";

interface PanelProps {
  title?: string;
  /** Quiet text at the end of the heading. */
  note?: string;
  children: ReactNode;
}

/** A sheet of frosted glass that groups content. */
export function Panel({ title, note, children }: PanelProps) {
  return (
    <section className={styles.panel}>
      {title && (
        <header className={styles.header}>
          <h2>{title}</h2>
          <span>{note}</span>
        </header>
      )}
      {children}
    </section>
  );
}
