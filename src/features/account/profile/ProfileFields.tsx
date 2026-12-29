import type { useProfileFormController, ProfileSection } from "@/controllers/account/useProfileFormController";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { useLanguage } from "@/shared/i18n/languageContext";
import type { MessageKey } from "@/shared/i18n/messages/th";
import styles from "./ProfileForm.module.css";

type ProfileFormState = ReturnType<typeof useProfileFormController>;

const HEADINGS: Record<ProfileSection, { heading: MessageKey; note: MessageKey }> = {
  internship: { heading: "account.profile.period", note: "account.profile.tab.internshipNote" },
  personal: { heading: "account.profile.personal", note: "account.profile.tab.personalNote" },
  company: { heading: "account.profile.company", note: "account.profile.tab.companyNote" },
  education: { heading: "account.profile.education", note: "account.profile.tab.educationNote" },
};

interface ProfileFieldsProps {
  form: ProfileFormState;
}

/** The fields of the currently selected profile section. */
export function ProfileFields({ form }: ProfileFieldsProps) {
  const { field, maxLengths } = form;
  const { t } = useLanguage();
  const heading = HEADINGS[form.section];

  return (
    <div className={styles.content}>
      <section className={styles.panel} data-initial-focus="">
        <header className={styles.intro}>
          <h3>{t(heading.heading)}</h3>
          <p>{t(heading.note)}</p>
        </header>

        {form.section === "internship" && (
          <>
            <section className={styles.period}>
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
            <div className={styles.group}>
              <h4>{t("account.profile.workdays")}</h4>
              <div className={styles.weekdays} role="group" aria-label={t("account.profile.workdays")}>
                {form.weekdays.map(({ name, label, checked, toggle }) => (
                  <label key={name}>
                    <input type="checkbox" aria-label={name} checked={checked} onChange={toggle} />
                    {label}
                  </label>
                ))}
              </div>
              {form.scheduleError && <p role="alert" className={styles.error}>{t("account.profile.workdaysError")}</p>}
            </div>
          </>
        )}

        {form.section === "personal" && (
          <>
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
          </>
        )}

        {form.section === "company" && (
          <>
            <FieldRow>
              <TextField label={t("account.profile.companyTh")} maxLength={200} {...field("companyTh")} />
              <TextField label={t("account.profile.companyEn")} maxLength={200} {...field("companyEn")} />
            </FieldRow>
            <div className={styles.address}>
              <h4>{t("account.profile.companyAddress")}</h4>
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
          </>
        )}

        {form.section === "education" && (
          <>
            <FieldRow>
              <TextField label={t("account.profile.academicYear")} placeholder={t("account.profile.academicYearPlaceholder")} maxLength={4} {...field("academicYear")} />
              <TextField label={t("account.profile.semester")} maxLength={20} {...field("semester")} />
            </FieldRow>
            <TextField label={t("account.profile.advisorName")} maxLength={150} {...field("advisorName")} />
          </>
        )}
      </section>
    </div>
  );
}
