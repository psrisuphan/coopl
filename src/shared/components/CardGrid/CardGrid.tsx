import { Children, type ReactNode } from "react";
import styles from "./CardGrid.module.css";

interface CardGridProps {
  /** Large cards fit two in a row, medium cards three. */
  size?: "medium" | "large";
  children: ReactNode;
}

/** Lays cards out in as many columns as fit. */
export function CardGrid({ size = "medium", children }: CardGridProps) {
  return (
    <ul className={styles.grid} data-size={size}>
      {Children.map(children, (card) => (
        <li>{card}</li>
      ))}
    </ul>
  );
}
