import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";
import { AccountGate } from "./AccountGate";
import { ProfileForm } from "./ProfileForm";

const TITLE = "โปรไฟล์";

export function ProfilePage() {
  return (
    <AccountGate title={TITLE} reason="เข้าสู่ระบบเพื่อให้เว็บช่วยกรอกชื่อและรหัสนิสิตในเอกสาร">
      {({ profile, saveProfile }) => (
        <PageBody>
          <PageTitle>{TITLE}</PageTitle>
          <h1>{TITLE}</h1>
          <ProfileForm profile={profile} saveProfile={saveProfile} />
        </PageBody>
      )}
    </AccountGate>
  );
}
