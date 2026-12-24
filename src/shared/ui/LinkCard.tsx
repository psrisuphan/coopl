import { Link } from "react-router";
import { ArtPanel } from "./ArtPanel";
import styles from "./LinkCard.module.css";
import type { Tone } from "./tone";

interface LinkCardProps {
  title: string;
  /** Short text above the title, such as a document code. */
  label?: string;
  art: string;
  tone: Tone;
  /** An address from ROUTES, or a full URL to another site. */
  to: string;
  action: string;
}

/** A card that opens a page. The whole card is clickable. */
export function LinkCard({ title, label, art, tone, to, action }: LinkCardProps) {
  return (
    <article className={styles.card} data-tone={tone}>
      <ArtPanel image={art} className={styles.art} />
      <div className={styles.body}>
        {label && <p className={styles.label}>{label}</p>}
        <h2 className={styles.title}>
          <Link to={to} className={styles.link}>
            {title}
          </Link>
        </h2>
      </div>
      <p className={styles.action}>{action}</p>
    </article>
  );
}
