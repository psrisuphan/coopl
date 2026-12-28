import { Link } from "react-router";
import { useAccountCardController } from "@/controllers/account/useAccountCardController";
import { Icon } from "@/shared/components/Icon/Icon";
import { ROUTES } from "@/shared/config/routes";
import { ProfileDialog } from "../profile/ProfileDialog";
import styles from "./AccountCard.module.css";

/** Who is signed in, at the bottom of the sidebar. */
export function AccountCard() {
  const { account, accountName, isEditing, openProfile, closeProfile } =
    useAccountCardController();

  switch (account.status) {
    case "unavailable":
      return null;
    case "loading":
      return <p className={styles.card}>กำลังโหลดข้อมูลบัญชี…</p>;
    case "signed-out":
      return (
        <div className={styles.card}>
          {account.signInFailed && <p role="alert">เข้าสู่ระบบไม่สำเร็จ</p>}
          <Link to={ROUTES.login} className={styles.action}>
            <Icon name="login" />
            เข้าสู่ระบบ
          </Link>
        </div>
      );
    case "failed":
      return (
        <div className={styles.card}>
          <p role="alert">โหลดข้อมูลบัญชีไม่สำเร็จ</p>
          <button type="button" className={styles.action} onClick={account.retry}>
            ลองอีกครั้ง
          </button>
          <button type="button" className={styles.signOut} onClick={account.signOut}>
            <Icon name="logout" />
            ออกจากระบบ
          </button>
        </div>
      );
    case "signed-in":
      return (
        <>
          <div className={styles.card}>
            <button
              type="button"
              className={styles.profile}
              title="แก้ไขโปรไฟล์"
              onClick={openProfile}
            >
              <Icon name="account_circle" />
              <span className={styles.name}>
                {accountName}
                <small>{account.profile.email}</small>
              </span>
              <Icon name="settings" />
            </button>
            <button type="button" className={styles.signOut} onClick={account.signOut}>
              <Icon name="logout" />
              ออกจากระบบ
            </button>
          </div>
          {isEditing && <ProfileDialog key={account.profile.id} account={account} onClose={closeProfile} />}
        </>
      );
  }
}
