import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";
import { Button } from "@/shared/ui/Button";
import { useAccount, type Account } from "../controllers/AccountProvider";
import { ProfileForm } from "./ProfileForm";

const TITLE = "โปรไฟล์";

export function ProfilePage() {
  return (
    <PageBody>
      <PageTitle>{TITLE}</PageTitle>
      <h1>{TITLE}</h1>
      <ProfileContent account={useAccount()} />
    </PageBody>
  );
}

function ProfileContent({ account }: { account: Account }) {
  switch (account.status) {
    case "unavailable":
      return <p>เว็บนี้ยังไม่เปิดให้เข้าสู่ระบบ</p>;
    case "loading":
      return <p>กำลังโหลดโปรไฟล์…</p>;
    case "signed-out":
      return (
        <>
          <p>เข้าสู่ระบบเพื่อให้เว็บช่วยกรอกชื่อและรหัสนิสิตในเอกสาร</p>
          <Button onClick={account.signIn}>เข้าสู่ระบบด้วย Google</Button>
        </>
      );
    case "failed":
      return (
        <>
          <p>โหลดโปรไฟล์ไม่สำเร็จ หน้าเอกสารยังใช้งานได้ตามปกติ</p>
          <Button onClick={account.retry}>ลองอีกครั้ง</Button>
        </>
      );
    case "signed-in":
      return <ProfileForm profile={account.profile} saveProfile={account.saveProfile} />;
  }
}
