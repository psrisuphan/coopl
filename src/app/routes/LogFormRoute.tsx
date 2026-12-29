import { useAccount } from "@/controllers/account/accountContext";
import { exportTabs } from "@/features/dailyLog/export/exportTabs";
import { LogForm } from "@/features/documents/log/LogForm";
import type { Profile } from "@/models/account/Profile";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { logDefaults } from "./profileDefaults";
import { dailyHours, describeEntry } from "@/rules/dailyLog/entries";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { Tabs } from "@/shared/components/Tabs/Tabs";
import { useLanguage } from "@/shared/i18n/languageContext";

/** Translate the signed-in log into printable records without exposing account credentials. */
export function LogFormRoute({ log, profile }: { log: DailyLog; profile: Profile }) {
  const account = useAccount();
  const { t } = useLanguage();
  if (account.status !== "signed-in") return null;
  const records = [...log.entries.values()].map((entry) => ({
    day: entry.day,
    working: entry.status === "working",
    description: describeEntry(entry),
    statusOnly: !entry.note.trim(),
    hours: dailyHours(entry),
    issues: entry.issues,
  }));
  return (
    <PageBody>
      <PageTitle>{t("log.form.title")}</PageTitle>
      <Tabs label={t("log.export.tabsLabel")} tabs={exportTabs()} />
      <LogForm
        key={account.userId}
        userId={account.userId}
        ownerId={profile.id}
        records={records}
        defaults={logDefaults(profile)}
        period={{ start: profile.internshipStart, end: profile.internshipEnd }}
        contacts={profile.contacts ?? []}
      />
    </PageBody>
  );
}
