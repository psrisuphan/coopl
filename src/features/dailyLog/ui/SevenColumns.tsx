import type { ReactNode } from "react";
import styles from "./SevenColumns.module.css";

/** One column per day of the week. Keeps weekday names above their days. */
export function SevenColumns({ children }: { children: ReactNode }) {
  return <div className={styles.columns}>{children}</div>;
}
