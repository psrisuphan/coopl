import type { IconName } from "@/shared/models/IconName";
import { Icon } from "../Icon/Icon";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
}

/** Shown where content will be, with what to do to get some. */
export function EmptyState({ icon, title, message }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}>
        <Icon name={icon} />
      </span>
      <p className={styles.title}>{title}</p>
      <p className={styles.message}>{message}</p>
    </div>
  );
}
