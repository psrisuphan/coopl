import type { ReactNode } from "react";
import styles from "./FieldRow.module.css";

/** Puts related fields side by side when there is room. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}
