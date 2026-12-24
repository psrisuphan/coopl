import styles from "./Loading.module.css";

/** A shimmering placeholder while something loads. */
export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className={styles.loading}>
      <span className={styles.label}>{label}</span>
      <span className={styles.block} />
      <span className={styles.block} />
    </div>
  );
}
