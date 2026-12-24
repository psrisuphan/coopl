import type { ReactNode } from "react";
import styles from "./FieldGroup.module.css";

interface FieldGroupProps {
  title: string;
  children: ReactNode;
}

/** A titled group of form controls. */
export function FieldGroup({ title, children }: FieldGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.title}>{title}</legend>
      {children}
    </fieldset>
  );
}
