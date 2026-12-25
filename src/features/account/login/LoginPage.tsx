import { Navigate } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import googleLogo from "@/shared/assets/art/google-g.svg";
import { BackLink } from "@/shared/components/BackLink/BackLink";
import { Notice } from "@/shared/components/Notice/Notice";
import { ROUTES } from "@/shared/config/routes";
import { WelcomeLayout } from "../welcome/WelcomeLayout";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const account = useAccount();
  if (account.status === "signed-in") return <Navigate to={ROUTES.home} replace />;

  return (
    <WelcomeLayout
      title="เข้าสู่ระบบ"
      back={<BackLink to={ROUTES.home}>กลับหน้าหลัก</BackLink>}
    >
      <p>เพื่อบันทึกงานรายวัน และให้เว็บช่วยกรอกชื่อกับรหัสนิสิตในเอกสาร</p>
      {account.status === "signed-out" && account.signInFailed && (
        <Notice tone="error">เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง</Notice>
      )}
      {account.status === "unavailable" ? (
        <Notice tone="warning">เว็บนี้ยังไม่เปิดให้เข้าสู่ระบบ</Notice>
      ) : (
        <button type="button" className={styles.google} onClick={account.signIn}>
          <img src={googleLogo} alt="" />
          เข้าสู่ระบบด้วย Google
        </button>
      )}
    </WelcomeLayout>
  );
}
