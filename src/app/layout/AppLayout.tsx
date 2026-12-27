import { Outlet, ScrollRestoration } from "react-router";
import styles from "./AppLayout.module.css";
import { Sidebar } from "./Sidebar";
import { SiteFooter } from "./SiteFooter";
import { useMobileLayout } from "./useMobileLayout";

/** The frame around every page: navigation, content and footer. */
export function AppLayout() {
  const mobile = useMobileLayout();

  return (
    <div className={styles.layout} data-mobile={mobile || undefined}>
      <Sidebar mobile={mobile} />
      <main className={styles.main}>
        <Outlet />
      </main>
      {!mobile && <SiteFooter />}
      <ScrollRestoration />
    </div>
  );
}
