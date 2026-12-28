import type { ReactNode } from "react";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import { ROUTES } from "@/shared/config/routes";
import { SystemCards } from "../cards/SystemCards";
import styles from "./HomePage.module.css";
import { InternshipChart, type ChartProgress } from "./InternshipChart";

interface HomePageProps {
  profilePrompt?: ReactNode;
  userName: string;
  periodText: string;
  progress: ChartProgress;
  today: { tone: "done" | "todo" | "off"; text: string };
  nextStep: string;
}

/** The first page for someone who is signed in. */
export function HomePage({ profilePrompt, userName, periodText, today, nextStep, progress }: HomePageProps) {
  return (
    <>
      <PageHero
        title={`สวัสดี ${userName}`}
        note={{ icon: "work", text: periodText }}
        tone="blue"
        art={<div className={styles.art}><PlannerArt size="small" /></div>}
      >
        <InternshipChart progress={progress} />
        <div className={styles.action}>
          <ButtonLink to={ROUTES.dailyLog} icon="edit_calendar">
            {nextStep}
          </ButtonLink>
          <p className={styles.today} data-look={today.tone} role="status">
            {today.text}
          </p>
        </div>
      </PageHero>
      <PageBody>
        {profilePrompt}
        <SystemCards />
      </PageBody>
    </>
  );
}
