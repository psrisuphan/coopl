import { NavLink } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import { useAccount } from "../controllers/AccountProvider";
import { displayName } from "../domain/profile";
import styles from "./AccountMenu.module.css";

/** Signing in and out, at the end of the main navigation. */
export function AccountMenu() {
  const account = useAccount();

  switch (account.status) {
    case "unavailable":
      return null;
    case "loading":
      return <p className={styles.note}>กำลังโหลดบัญชี…</p>;
    case "signed-out":
      return (
        <div className={styles.menu}>
          {account.signInFailed && (
            <p role="alert" className={styles.note}>
              เข้าสู่ระบบไม่สำเร็จ
            </p>
          )}
          <button type="button" onClick={account.signIn}>
            เข้าสู่ระบบด้วย Google
          </button>
        </div>
      );
    case "failed":
      return (
        <div className={styles.menu}>
          <p className={styles.note}>โหลดบัญชีไม่สำเร็จ</p>
          <button type="button" onClick={account.retry}>
            ลองอีกครั้ง
          </button>
          <button type="button" onClick={account.signOut}>
            ออกจากระบบ
          </button>
        </div>
      );
    case "signed-in":
      return (
        <div className={styles.menu}>
          <NavLink to={ROUTES.profile}>{displayName(account.profile)}</NavLink>
          <button type="button" onClick={account.signOut}>
            ออกจากระบบ
          </button>
        </div>
      );
  }
}
