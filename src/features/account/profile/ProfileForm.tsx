import { useProfileFormController } from "@/controllers/account/useProfileFormController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { useLanguage } from "@/shared/i18n/languageContext";
import { PolicyDialog } from "./PolicyDialog";
import styles from "./ProfileForm.module.css";

export function SetupForm({ account }: { account: SignedInAccount }) {
  const form = useProfileFormController(account, () => {});
  return <ProfileForm form={form} />;
}

interface ProfileFormProps {
  form: ReturnType<typeof useProfileFormController>;
  focusCompany?: boolean;
}

export function ProfileForm({ form, focusCompany }: ProfileFormProps) {
  const { field, maxLengths } = form;
  const { t } = useLanguage();

  return (
    <fieldset className={styles.form} disabled={form.isSaving} aria-busy={form.isSaving}>
      <section className={styles.period}>
        <h3>{t("account.profile.period")}</h3>
        <FieldRow>
          <TextField type="date" label={t("account.profile.start")} {...field("internshipStart")} />
          <TextField
            type="date"
            label={t("account.profile.end")}
            error={form.periodError}
            {...field("internshipEnd")}
          />
        </FieldRow>
      </section>

      {!form.isFirstTime && (
        <>
          <section className={styles.details}>
            <h3>{t("account.profile.personal")}</h3>
            <FieldRow>
              <TextField
                label={t("account.profile.prefix")}
                placeholder={t("account.profile.prefixPlaceholder")}
                maxLength={maxLengths.prefix}
                {...field("prefix")}
              />
              <TextField label={t("account.profile.firstName")} maxLength={maxLengths.firstName} {...field("firstName")} />
            </FieldRow>
            <FieldRow>
              <TextField label={t("account.profile.lastName")} maxLength={maxLengths.lastName} {...field("lastName")} />
              <TextField
                label={t("account.profile.studentId")}
                placeholder={t("account.profile.studentIdPlaceholder")}
                maxLength={maxLengths.studentId}
                {...field("studentId")}
              />
            </FieldRow>
          </section>

          <section className={styles.details}>
            <h3>{t("account.profile.workdays")}</h3>
            <div className={styles.weekdays} role="group" aria-label={t("account.profile.workdays")}>
              {form.weekdays.map(({ name, label, checked, toggle }) => (
                <label key={name}>
                  <input type="checkbox" aria-label={name} checked={checked} onChange={toggle} />
                  {label}
                </label>
              ))}
            </div>
            {form.scheduleError && <p role="alert" className={styles.error}>{t("account.profile.workdaysError")}</p>}
          </section>

          <section className={styles.details} data-initial-focus={focusCompany || undefined}>
            <h3>{t("account.profile.company")}</h3>
            <TextField label={t("account.profile.companyTh")} maxLength={200} {...field("companyTh")} />
            <TextField label={t("account.profile.companyEn")} maxLength={200} {...field("companyEn")} />
            <TextField label={t("account.profile.companyAddress")} maxLength={500} {...field("companyAddress")} />
            <details className={styles.address}>
              <summary>{t("account.profile.addressDetails")}</summary>
              <div className={styles.details}>
                <FieldRow>
                  <TextField label={t("account.profile.addressNo")} maxLength={100} {...field("companyAddressNo")} />
                  <TextField label={t("account.profile.road")} maxLength={100} {...field("companyRoad")} />
                </FieldRow>
                <FieldRow>
                  <TextField label={t("account.profile.soi")} maxLength={100} {...field("companySoi")} />
                  <TextField label={t("account.profile.subdistrict")} maxLength={100} {...field("companySubdistrict")} />
                </FieldRow>
                <FieldRow>
                  <TextField label={t("account.profile.district")} maxLength={100} {...field("companyDistrict")} />
                  <TextField label={t("account.profile.province")} maxLength={100} {...field("companyProvince")} />
                </FieldRow>
              </div>
            </details>
            <FieldRow>
              <TextField label={t("account.profile.postcode")} maxLength={10} {...field("companyPostcode")} />
              <TextField label={t("account.profile.workingHours")} placeholder="08:30-17:30" maxLength={30} {...field("workingHours")} />
            </FieldRow>
            <FieldRow>
              <TextField label={t("account.profile.department")} maxLength={100} {...field("department")} />
              <TextField label={t("account.profile.jobPosition")} maxLength={100} {...field("jobPosition")} />
            </FieldRow>
            <FieldRow>
              <TextField label={t("account.profile.supervisorName")} maxLength={150} {...field("supervisorName")} />
              <TextField label={t("account.profile.supervisorPosition")} maxLength={100} {...field("supervisorPosition")} />
            </FieldRow>
          </section>
          <section className={styles.details}>
            <h3>{t("account.profile.education")}</h3>
            <FieldRow>
              <TextField label={t("account.profile.academicYear")} placeholder={t("account.profile.academicYearPlaceholder")} maxLength={4} {...field("academicYear")} />
              <TextField label={t("account.profile.semester")} maxLength={20} {...field("semester")} />
            </FieldRow>
            <TextField label={t("account.profile.advisorName")} maxLength={150} {...field("advisorName")} />
          </section>
        </>
      )}

      <div className={styles.policy}>
        {form.isFirstTime && (
          <label>
            <input
              type="checkbox"
              checked={form.hasAgreed}
              onChange={(event) => form.setHasAgreed(event.target.checked)}
            />
            {t("account.profile.agree")}
          </label>
        )}
        <button type="button" onClick={form.openPolicy}>
          {t("account.policy.title")}
        </button>
      </div>

      <div className={form.isFirstTime ? styles.details : styles.actions}>
        {form.hasFailed && <Notice tone="error">{t("account.profile.failed")}</Notice>}
        <Button icon="check" disabled={!form.canSave} onClick={form.save}>
          {form.submitLabel}
        </Button>
      </div>

      {form.isReadingPolicy && (
        <PolicyDialog
          onClose={form.closePolicy}
          onAccept={form.hasAgreed ? undefined : form.acceptPolicy}
        />
      )}
    </fieldset>
  );
}
