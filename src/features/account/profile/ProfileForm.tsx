import { useProfileFormController, type ProfileSection } from "@/controllers/account/useProfileFormController";
import type { SignedInAccount } from "@/models/account/Account";
import type { IconName } from "@/shared/models/IconName";
import { Button } from "@/shared/components/Button/Button";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Icon } from "@/shared/components/Icon/Icon";
import { Notice } from "@/shared/components/Notice/Notice";
import { useLanguage } from "@/shared/i18n/languageContext";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { PolicyDialog } from "./PolicyDialog";
import { ProfileFields } from "./ProfileFields";
import styles from "./ProfileForm.module.css";

export function SetupForm({ account }: { account: SignedInAccount }) {
  const form = useProfileFormController(account, () => {});
  return <ProfileForm form={form} />;
}

interface ProfileFormProps {
  form: ReturnType<typeof useProfileFormController>;
}

const SECTION_TABS: { id: ProfileSection; icon: IconName; label: MessageKey }[] = [
  { id: "internship", icon: "calendar_month", label: "account.profile.tab.internship" },
  { id: "personal", icon: "account_circle", label: "account.profile.tab.personal" },
  { id: "company", icon: "work", label: "account.profile.tab.company" },
  { id: "contacts", icon: "group", label: "account.profile.tab.contacts" },
  { id: "education", icon: "description", label: "account.profile.tab.education" },
];

export function ProfileForm({ form }: ProfileFormProps) {
  const { field } = form;
  const { t } = useLanguage();

  return (
    <fieldset
      className={`${styles.form} ${!form.isFirstTime ? styles.editing : ""}`}
      disabled={form.isSaving}
      aria-busy={form.isSaving}
    >
      {form.isFirstTime ? (
        <>
          <section className={styles.period} data-initial-focus="">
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
          <div className={styles.policy}>
            <label>
              <input
                type="checkbox"
                checked={form.hasAgreed}
                onChange={(event) => form.setHasAgreed(event.target.checked)}
              />
              {t("account.profile.agree")}
            </label>
            <button type="button" onClick={form.openPolicy}>
              {t("account.policy.title")}
            </button>
          </div>
          <div className={styles.setupActions}>
            {form.hasFailed && <Notice tone="error">{t("account.profile.failed")}</Notice>}
            <Button icon="check" disabled={!form.canSave} onClick={form.save}>
              {form.submitLabel}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className={styles.workspace}>
            <aside className={styles.rail}>
              <div className={styles.identity}>
                <span className={styles.avatar}><Icon name="account_circle" /></span>
                <span className={styles.identityText}>
                  <small>{t("account.profile.identity")}</small>
                  <strong>{form.profileName}</strong>
                  <span>{form.profileEmail}</span>
                </span>
              </div>
              <nav className={styles.nav} aria-label={t("account.profile.sections")}>
                {SECTION_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={styles.navItem}
                    aria-current={form.section === tab.id ? "true" : undefined}
                    onClick={() => form.setSection(tab.id)}
                  >
                    <span className={styles.navIcon}><Icon name={tab.icon} /></span>
                    <span>{t(tab.label)}</span>
                    {tab.id === "internship" && form.hasScheduleError && (
                      <span className={styles.navAlert} aria-hidden="true">!</span>
                    )}
                  </button>
                ))}
              </nav>
            </aside>
            <ProfileFields key={form.section} form={form} />
          </div>
          <div className={styles.footer}>
            {form.hasFailed && <Notice tone="error">{t("account.profile.failed")}</Notice>}
            <div className={styles.footerRow}>
              <div className={styles.footerMeta}>
                <button type="button" className={styles.policyLink} onClick={form.openPolicy}>
                  <Icon name="lock" />
                  {t("account.policy.title")}
                </button>
                {form.hasUnsavedChanges && (
                  <span className={styles.unsaved}>
                    <span className={styles.unsavedDot} aria-hidden="true" />
                    {t("account.profile.unsaved")}
                  </span>
                )}
              </div>
              <Button icon="check" disabled={!form.canSave} onClick={form.save}>
                {form.submitLabel}
              </Button>
            </div>
          </div>
        </>
      )}

      {form.isReadingPolicy && (
        <PolicyDialog
          onClose={form.closePolicy}
          onAccept={form.hasAgreed ? undefined : form.acceptPolicy}
        />
      )}
    </fieldset>
  );
}
