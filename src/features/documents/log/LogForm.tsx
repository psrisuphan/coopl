import { DownloadReview } from "../form/DownloadReview";
import { DraftBar } from "../form/DraftBar";
import { useLogFormController, type LogFormProps } from "@/controllers/documents/useLogFormController";
import firstSheet from "@/data/documents/forms/pt02/page-1.png";
import nextSheet from "@/data/documents/forms/pt02/page-2.png";
import { Button } from "@/shared/components/Button/Button";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { SelectField } from "@/shared/components/Field/SelectField";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { Panel } from "@/shared/components/Panel/Panel";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import { InkPicker } from "../form/InkPicker";
import { PagePreview } from "../form/PagePreview";
import styles from "./LogForm.module.css";

export function LogForm(props: LogFormProps) {
  const form = useLogFormController(props);
  const { current, count, page, errors, status } = form;
  const { t } = useLanguage();

  return (
    <>
      <h1 className={styles.title}>{t("docs.log.title")}</h1>
      <DraftBar {...form.draft} onDelete={form.reset} />
      <div className={styles.columns}>
        <div className={styles.fields}>
          <Panel title={t("docs.log.rangeTitle")} note={t("docs.log.dayCount", { count: form.dayOptions.length })}>
            <FieldRow>
              <TextField type="date" label={t("docs.log.from")} value={form.start} onChange={form.changeStart} />
              <TextField type="date" label={t("docs.log.to")} value={form.end} onChange={form.changeEnd} error={form.rangeError} />
            </FieldRow>
          </Panel>
          {current ? (
            <>
              <Panel title={t("docs.log.detailsTitle")}>
                <div className={styles.stack}>
                  <TextField label={t("docs.log.name")} {...form.detail("name")} />
                  <FieldRow>
                    <TextField label={t("docs.log.studentId")} {...form.detail("studentId")} />
                    <TextField label={t("docs.log.year")} placeholder={t("docs.log.yearPlaceholder")} maxLength={4} {...form.detail("year")} />
                  </FieldRow>
                  <TextField label={t("docs.log.workplace")} {...form.detail("workplace")} />
                  <TextField label={t("docs.log.supervisor")} {...form.detail("supervisor")} />
                  <TextField label={t("docs.log.position")} {...form.detail("position")} />
                  <TextField label={t("docs.log.hours")} placeholder={t("docs.log.hoursPlaceholder")} {...form.detail("hours")} />
                  {form.contactPicker && (
                    <SelectField
                      label={form.contactPicker.label}
                      value={form.contactPicker.value}
                      options={form.contactPicker.options}
                      onChange={form.contactPicker.onChange}
                    />
                  )}
                </div>
              </Panel>
              <Panel title={t("docs.log.dailyTitle")}>
                <div className={styles.stack}>
                  <p className={styles.hint}>{t("docs.log.dailyHint")}</p>
                  <SelectField label={t("docs.log.pickDay")} value={current.day} options={form.dayOptions} onChange={form.selectDay} />
                  <TextField label={t("docs.log.dayHours")} {...form.field("hours")} />
                  <TextField type="multiline" label={t("docs.log.description")} {...form.field("description")} />
                  <TextField type="multiline" label={t("docs.log.issues")} {...form.field("issues")} />
                </div>
              </Panel>
            </>
          ) : !form.rangeError && (
            <Panel>
              <div className={styles.stack}>
                <p>{props.records.length ? t("docs.log.noEntries") : t("docs.log.noLogs")}</p>
                <ButtonLink to={ROUTES.dailyLog} icon="calendar_month">{t("docs.log.openCalendar")}</ButtonLink>
              </div>
            </Panel>
          )}
        </div>
        {current && (
          <aside className={styles.preview} aria-label={t("docs.form.previewAria")}>
            <div className={styles.pager}>
              <Button variant="secondary" icon="chevron_left" aria-label={t("docs.log.prevPage")}
                disabled={page === 0} onClick={() => form.setPage(page - 1)} />
              <span aria-live="polite">{t("docs.log.page", { page: page + 1, count })}</span>
              <Button variant="secondary" icon="chevron_right" aria-label={t("docs.log.nextPage")}
                disabled={page === count - 1} onClick={() => form.setPage(page + 1)} />
            </div>
            <PagePreview page={{ ...form.preview, image: page === 0 ? firstSheet : nextSheet }} />
            <InkPicker label={t("docs.form.ink")} value={form.ink} onChange={form.setInk} />
            <DownloadReview reminders={form.reminders} />
            {errors.length > 0 && <Notice tone="warning">{errors[0]}</Notice>}
            {status === "failed" && <Notice tone="error">{t("docs.form.downloadFailed")}</Notice>}
            <Button icon="download" disabled={status === "working" || errors.length > 0} onClick={form.download}>
              {status === "working" ? t("docs.form.building") : t("docs.form.download")}
            </Button>
          </aside>
        )}
      </div>
    </>
  );
}
