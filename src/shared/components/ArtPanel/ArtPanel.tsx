import styles from "./ArtPanel.module.css";

interface ArtPanelProps {
  image: string;
  className?: string;
}

/** A gently floating illustration on a tinted background. */
export function ArtPanel({ image, className = "" }: ArtPanelProps) {
  return (
    <div className={`${styles.panel} ${className}`}>
      <img src={image} alt="" className={styles.image} />
    </div>
  );
}
