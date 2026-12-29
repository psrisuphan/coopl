import styles from "./Skeleton.module.css";

interface SkeletonProps {
  className?: string;
}

/** A quiet placeholder shape for content that is still loading. */
export function Skeleton({ className }: SkeletonProps) {
  return <span aria-hidden="true" className={className ? `${styles.skeleton} ${className}` : styles.skeleton} />;
}
