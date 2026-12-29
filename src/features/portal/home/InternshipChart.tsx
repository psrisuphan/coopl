import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./HomePage.module.css";

function ElapsedRing({ percent }: { percent: number }) {
  const { t } = useLanguage();
  return (
    <svg
      className={styles.ring}
      viewBox="0 0 144 144"
      role="progressbar"
      aria-label={t("home.ring.aria")}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <circle cx="72" cy="72" r="63" style={{ fill: "var(--color-chart-face)" }} stroke="currentColor" strokeWidth="2.4" />
      <g fill="none" strokeWidth="14" transform="rotate(-90 72 72)">
        <circle cx="72" cy="72" r="55" style={{ stroke: "var(--color-chart-track)" }} />
        <circle cx="72" cy="72" r="55" style={{ stroke: "var(--color-chart-value)" }} pathLength="100"
          className={styles.arc} strokeDasharray="100" strokeDashoffset={100 - percent} />
      </g>
      <circle cx="72" cy="72" r="47" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <g transform={`rotate(${percent * 3.6} 72 72)`}>
        <g className={styles.marker}>
          <path transform={`rotate(${-percent * 3.6} 72 17)`}
            d="m72 4 4 8.5 9.5 1.3-7 6.6 1.7 9.1-8.2-4.4-8.2 4.4 1.7-9.1-7-6.6 9.5-1.3Z"
            style={{ fill: "var(--color-chart-marker)" }} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      </g>
      <g textAnchor="middle" fill="currentColor">
        <text x="72" y="61" fontSize="15" fontWeight="500">{t("home.ring.elapsed")}</text>
        <text x="72" y="92" fontSize="30" fontWeight="750">{percent}<tspan fontSize="20">%</tspan></text>
      </g>
    </svg>
  );
}

function Sketch({ kind }: { kind: "week" | "work" | "log" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" style={{ fill: "var(--color-chart-face)" }} stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {kind === "week" && (
        <g transform="rotate(-7 16 16)">
          <rect x="3" y="5" width="26" height="23" rx="3" />
          <path fill="#ff815e" d="M3 12V8q0-3 3-3h20q3 0 3 3v4Z" />
          <path d="M10 3v5m12-5v5M9 17h2m4 0h2m4 0h2M9 22h2m4 0h2" />
        </g>
      )}
      {kind === "work" && (
        <g transform="rotate(5 16 16)">
          <path fill="none" d="M11 10V6q0-2 2-2h6q2 0 2 2v4" />
          <rect x="3" y="9" width="26" height="18" rx="3" fill="#59b88c" />
          <path fill="#98dfb6" d="M3 16v-4q0-3 3-3h20q3 0 3 3v4q-13 5-26 0Z" />
          <rect x="14" y="16" width="4" height="5" rx="1" fill="#ffda49" />
        </g>
      )}
      {kind === "log" && (
        <g transform="rotate(-6 16 16)">
          <rect x="6" y="3" width="21" height="26" rx="3" fill="#a5d9fc" />
          <path d="M4 9h5m-5 7h5m-5 7h5" />
          <path fill="none" d="m13 16 3 3 6-7" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}

export interface ChartProgress {
  elapsedPercent: number;
  week?: number;
  totalWeeks: number;
  elapsedWorkdays: number;
  totalWorkdays: number;
  remainingWorkdays: number;
  workdayPercent: number | null;
  recordedDays?: number;
}

export function InternshipChart({ progress }: { progress: ChartProgress }) {
  const { week, totalWeeks, elapsedWorkdays, totalWorkdays, recordedDays } = progress;
  const { t } = useLanguage();
  return (
    <div className={styles.chart}>
      <ElapsedRing percent={progress.elapsedPercent} />
      <dl className={styles.stats}>
        <div>
          <dt><Sketch kind="week" />{week !== undefined ? t("home.stats.week") : t("home.stats.totalWeeks")}</dt>
          <dd>{week !== undefined ? <>{week}<span> / {totalWeeks}</span></> : totalWeeks}</dd>
        </div>
        <div>
          <dt><Sketch kind="work" />{t("home.stats.workdays")}</dt>
          <dd title={progress.workdayPercent === null ? undefined : t("home.stats.workdaysTitle", { percent: progress.workdayPercent })}>
            {totalWorkdays ? <>{elapsedWorkdays}<span> / {totalWorkdays}</span></> : "—"}
          </dd>
        </div>
        <div>
          <dt><Sketch kind="log" />{t("home.stats.recorded")}</dt>
          <dd>{recordedDays === undefined ? "—" : <>{recordedDays}<span> {t("home.stats.daysUnit")}</span></>}</dd>
        </div>
      </dl>
      <p className={styles.remaining}>
        {totalWorkdays
          ? <>{t("home.remainingPrefix")}<strong>{progress.remainingWorkdays}</strong>{t("home.remainingSuffix")}</>
          : t("home.noWorkdays")}
      </p>
    </div>
  );
}
