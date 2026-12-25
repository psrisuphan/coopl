import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import { ROUTES } from "@/shared/config/routes";
import { SystemCards } from "../cards/SystemCards";
import styles from "./WelcomePage.module.css";

interface WelcomePageProps {
  canSignIn: boolean;
  documentsNote: string;
}

/** The first page for visitors. Documents work without signing in. */
export function WelcomePage({ canSignIn, documentsNote }: WelcomePageProps) {
  return (
    <>
      <PageHero
        title="ระบบจัดการเอกสารสหกิจศึกษา"
        note={{ icon: "description", text: "กรอกแบบฟอร์ม CPE-PT และบันทึกงานรายวัน" }}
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
        <SystemCards dailyLogNote="ปฏิทินและส่งออก" documentsNote={documentsNote} />
      </PageBody>
    </>
  );
}
