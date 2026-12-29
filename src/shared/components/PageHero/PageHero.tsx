import type { ReactNode } from "react";
import type { IconName } from "@/shared/models/IconName";
import type { Stat } from "@/shared/models/Stat";
import type { Tone } from "@/shared/models/Tone";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ArtPanel } from "../ArtPanel/ArtPanel";
import { Icon } from "../Icon/Icon";
import { PageTitle } from "../PageTitle/PageTitle";
import { ProgressBar } from "../ProgressBar/ProgressBar";
import styles from "./PageHero.module.css";

interface PageHeroProps {
  title: string;
  note?: { icon: IconName; text: string };
  stats?: Stat[];
  /** How much of something has passed, from 0 to 100. */
  percent?: number;
  tone: Tone;
  /** An illustration file, or a drawing of its own. */
  art: string | ReactNode;
  children?: ReactNode;
}

/** The illustrated heading at the top of a main page. */
export function PageHero(props: PageHeroProps) {
  const { title, note, stats = [], percent, tone, art, children } = props;
  const { t } = useLanguage();

  return (
    <header
      data-no-print
      data-tone={tone}
      className={styles.hero}
      data-compact={(!note && !stats.length) || undefined}
      data-illustrated={typeof art !== "string" || undefined}
    >
      <PageTitle>{title}</PageTitle>
      <div className={styles.copy}>
        <h1>{title}</h1>
        {note && (
          <p className={styles.note}>
            <Icon name={note.icon} />
            {note.text}
          </p>
        )}
        {stats.length > 0 && (
          <dl className={styles.stats}>
            {stats.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {percent !== undefined && (
          <div className={styles.progress}>
            {t("hero.elapsed", { percent })}
            <ProgressBar value={percent} max={100} label={t("hero.progressAria")} />
          </div>
        )}
        {children}
      </div>
      {typeof art === "string" ? <ArtPanel image={art} className={styles.art} /> : art}
    </header>
  );
}
