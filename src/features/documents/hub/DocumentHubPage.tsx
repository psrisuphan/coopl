import { Link } from "react-router";
import { useDocumentHubController } from "@/controllers/documents/useDocumentHubController";
import { SelectField } from "@/shared/components/Field/SelectField";
import { TextField } from "@/shared/components/Field/TextField";
import { Icon } from "@/shared/components/Icon/Icon";
import { useLanguage } from "@/shared/i18n/languageContext";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import heroArt from "../assets/hero-documents.svg";
import { documentArt } from "../shared/documentArt";
import styles from "./DocumentHubPage.module.css";

export function DocumentHubPage({ ownerId }: { ownerId?: string }) {
  const { groups, options, submitted, count, syncFailed, refreshAccount, saving } = useDocumentHubController(ownerId);
  const { t } = useLanguage();

  return (
    <>
      <PageHero title={t("docs.hub.title")} tone="green" art={heroArt} />
      <PageBody>
        <div className={styles.summary}>
          <strong aria-live="polite">{t("docs.hub.submitted", { submitted, count })}</strong>
          <progress aria-label={t("docs.hub.progressAria")} value={submitted} max={count} />
          {syncFailed ? (
            <button className={styles.retry} onClick={refreshAccount}>{t("docs.hub.syncFailed")}</button>
          ) : (
            <small role="status">{saving ? t("docs.hub.saving") : ownerId ? t("docs.hub.synced") : t("docs.hub.localOnly")}</small>
          )}
        </div>
        {groups.map(({ stage, rows }) => (
          <section key={stage} className={styles.group}>
            <h2>{stage}</h2>
            {rows.map(row => (
              <article key={row.id} className={styles.row} aria-label={row.code} data-status={row.status}>
                <Link to={row.to}>
                  <img src={documentArt(row.id)} alt="" />
                  <div>
                    <small>{row.code}</small>
                    <h3>{row.title}</h3>
                    {row.id === "pt02" && <small>{t("docs.hub.fromLog")}</small>}
                  </div>
                  <Icon name="arrow_forward" />
                </Link>
                <div className={styles.controls}>
                  <SelectField label={t("docs.hub.status")} value={row.status} options={options} onChange={row.changeStatus} />
                  <TextField type="date" label={t("docs.hub.deadline")} value={row.deadline} onChange={row.changeDeadline} />
                  {row.hint && <strong data-overdue={row.overdue}>{row.hint}</strong>}
                  {row.failed && <span role="alert">
                    {t("docs.hub.saveFailed")} <button className={styles.retry} onClick={row.retry}>{t("common.retry")}</button>
                  </span>}
                </div>
              </article>
            ))}
          </section>
        ))}
      </PageBody>
    </>
  );
}
