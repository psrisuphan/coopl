import { useId, type ReactNode } from "react";
import styles from "./LabelledControl.module.css";

interface ControlProps {
  id: string;
  className: string | undefined;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

interface LabelledControlProps {
  label: string;
  error?: string;
  /** Renders the control itself, with the props that tie it to its label. */
  children: (controlProps: ControlProps) => ReactNode;
}

/** The label and error message shared by every kind of form control. */
export function LabelledControl({ label, error, children }: LabelledControlProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        className: styles.control,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
