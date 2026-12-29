import type { ReactNode } from "react";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import { PreferenceToggles } from "@/shared/components/PreferenceToggles/PreferenceToggles";
import styles from "./WelcomeLayout.module.css";

interface WelcomeLayoutProps {
  title: string;
  /** The way out, above the title. */
  back: ReactNode;
  children: ReactNode;
}

/** The two-part sheet for signing in and setting up. */
export function WelcomeLayout({ title, back, children }: WelcomeLayoutProps) {
  return (
    <main className={styles.page} data-tone="blue">
      <PageTitle>{title}</PageTitle>
      <div className={styles.sheet}>
        <section className={styles.content}>
          <div className={styles.top}>
            <div>{back}</div>
            <PreferenceToggles className={styles.toggles} />
          </div>
          <h1>{title}</h1>
          {children}
        </section>
        <div className={styles.art}>
          <PlannerArt size="large" />
        </div>
      </div>
    </main>
  );
}
