import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { EmptyState } from "@/shared/components/EmptyState/EmptyState";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { ROUTES } from "@/shared/config/routes";
import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  return (
    <PageBody>
      <PageTitle>ไม่พบหน้านี้</PageTitle>
      <h1 className={styles.title}>ไม่พบหน้านี้</h1>
      <EmptyState icon="search" title="ไม่มีหน้านี้ในเว็บ" message="ลิงก์อาจผิดหรือหน้าถูกย้ายแล้ว" />
      <p className={styles.action}>
        <ButtonLink to={ROUTES.home} icon="home">
          กลับหน้าหลัก
        </ButtonLink>
      </p>
    </PageBody>
  );
}
