import { ArtPanel } from "./ArtPanel";
import styles from "./PageHero.module.css";
import { PageTitle } from "./PageTitle";
import type { Tone } from "./tone";

interface PageHeroProps {
  title: string;
  description: string;
  art: string;
  tone: Tone;
}

/** The illustrated heading at the top of a main page. */
export function PageHero({ title, description, art, tone }: PageHeroProps) {
  return (
    <header className={styles.hero} data-tone={tone}>
      <PageTitle>{title}</PageTitle>
      <div className={styles.content}>
        <div>
          <h1>{title}</h1>
          <p className={styles.description}>{description}</p>
        </div>
        <ArtPanel image={art} className={styles.art} />
      </div>
    </header>
  );
}
