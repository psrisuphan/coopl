import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { ROUTES } from "@/shared/config/routes";
import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  return (
    <PageBody>
      <PageTitle>ไม่พบหน้านี้</PageTitle>
      <h1 className={styles.title}>ไม่พบหน้านี้</h1>
      <p className={styles.action}>ลิงก์อาจไม่ถูกต้อง หรือหน้านี้อาจถูกย้ายไปแล้ว</p>
      <p className={styles.action}>
        <ButtonLink to={ROUTES.home} icon="home">
          กลับหน้าหลัก
        </ButtonLink>
      </p>
    </PageBody>
  );
}
