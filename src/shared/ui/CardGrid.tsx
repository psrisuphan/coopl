import { Children, type ReactNode } from "react";
import styles from "./CardGrid.module.css";

/** Lays cards out in as many columns as fit. */
export function CardGrid({ children }: { children: ReactNode }) {
  return (
    <ul className={styles.grid}>
      {Children.map(children, (card) => (
        <li>{card}</li>
      ))}
    </ul>
  );
}
