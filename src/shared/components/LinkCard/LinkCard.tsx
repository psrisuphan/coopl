import { Link } from "react-router";
import type { Tone } from "@/shared/models/Tone";
import { ArtPanel } from "../ArtPanel/ArtPanel";
import { Icon } from "../Icon/Icon";
import styles from "./LinkCard.module.css";

interface LinkCardProps {
  title: string;
  /** Short text above the title, such as a document code. */
  label?: string;
  /** Short text beside the title, such as a count. */
  note?: string;
  art: string;
  tone: Tone;
  size?: "medium" | "large";
  /** An address from ROUTES. */
  to: string;
  action: string;
}

/** A card that opens a page. The whole card is clickable. */
export function LinkCard(props: LinkCardProps) {
  const { title, label, note, art, tone, size = "medium", to, action } = props;

  return (
    <article className={styles.card} data-tone={tone} data-size={size}>
      <ArtPanel image={art} className={styles.art} />
      <div className={styles.body}>
        {label && <p className={styles.label}>{label}</p>}
        <h2 className={styles.title}>
          <Link to={to} className={styles.link}>
            {title}
          </Link>
        </h2>
        {note && <p className={styles.note}>{note}</p>}
      </div>
      <p className={styles.action}>
        {action}
        <Icon name="arrow_forward" />
      </p>
    </article>
  );
}
