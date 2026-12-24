import { NavLink, Outlet, ScrollRestoration } from "react-router";
import { AccountMenu } from "@/features/account/ui/AccountMenu";
import { ROUTES } from "@/shared/config/routes";
import styles from "./Layout.module.css";

const AUTHOR_URL = "https://github.com/psrisuphan";

/** The frame around every page: navigation, content and footer. */
export function Layout() {
  return (
    <div className={styles.layout}>
      <nav data-no-print className={styles.sidebar} aria-label="เมนูหลัก">
        <NavLink to={ROUTES.home}>หน้าหลัก</NavLink>
        <NavLink to={ROUTES.documents}>ระบบทำเอกสาร</NavLink>
        <NavLink to={ROUTES.downloads}>เอกสารเปล่า</NavLink>
        <NavLink to={ROUTES.dailyLog}>บันทึกงานรายวัน</NavLink>
        <AccountMenu />
      </nav>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer data-no-print className={styles.footer}>
        <p>ระบบจัดการเอกสารสหกิจศึกษา ไม่ใช่ระบบทางการของสถานศึกษาหรือสถานประกอบการ</p>
        <a href={AUTHOR_URL}>สร้างโดย psrisuphan</a>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
