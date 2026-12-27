import { EXPORT_TABS } from "@/features/dailyLog/export/exportTabs";
import { LogForm } from "@/features/documents/log/LogForm";
import type { Profile } from "@/models/account/Profile";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { studentName } from "@/rules/account/profileRules";
import { describeEntry } from "@/rules/dailyLog/entries";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { Tabs } from "@/shared/components/Tabs/Tabs";

/** Translate the signed-in log into printable records without exposing account credentials. */
export function LogFormRoute({ log, profile }: { log: DailyLog; profile: Profile }) {
  const records = [...log.entries.values()].map((entry) => ({
    day: entry.day,
    working: entry.status === "working",
    description: describeEntry(entry),
  }));
  return (
    <PageBody>
      <PageTitle>CPE-PT-02 · ตารางบันทึกการปฏิบัติงาน</PageTitle>
      <Tabs label="รูปแบบการส่งออก" tabs={EXPORT_TABS} />
      <LogForm
        records={records}
        student={{ name: studentName(profile), studentId: profile.studentId }}
        period={{ start: profile.internshipStart, end: profile.internshipEnd }}
      />
    </PageBody>
  );
}
