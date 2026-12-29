import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <PageBody>
      <PageTitle>{t("notFound.title")}</PageTitle>
      <h1 className={styles.title}>{t("notFound.title")}</h1>
      <p className={styles.action}>{t("notFound.text")}</p>
      <p className={styles.action}>
        <ButtonLink to={ROUTES.home} icon="home">
          {t("common.home")}
        </ButtonLink>
      </p>
    </PageBody>
  );
}
