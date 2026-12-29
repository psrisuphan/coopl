import type { ReactNode } from "react";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import { ROUTES } from "@/shared/config/routes";
import { SystemCards } from "../cards/SystemCards";
import styles from "./WelcomePage.module.css";

interface WelcomePageProps {
  canSignIn: boolean;
  deadlines: ReactNode;
}

/** The first page for visitors. Documents work without signing in. */
export function WelcomePage({ canSignIn, deadlines }: WelcomePageProps) {
  return (
    <>
      <PageHero
        title="สมุดสหกิจศึกษา"
        note={{ icon: "description", text: "บันทึกงานรายวันและกรอกแบบฟอร์ม CPE-PT" }}
        tone="blue"
        art={<PlannerArt size="small" />}
      >
        {canSignIn && (
          <div className={styles.action}>
            <ButtonLink to={ROUTES.login} icon="login">
              เข้าสู่ระบบ
            </ButtonLink>
          </div>
        )}
      </PageHero>
      <PageBody>
        {deadlines}
        <SystemCards />
      </PageBody>
    </>
  );
}
