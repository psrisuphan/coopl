import { Outlet, ScrollRestoration } from "react-router";
import styles from "./AppLayout.module.css";
import { Sidebar } from "./Sidebar";
import { SiteFooter } from "./SiteFooter";

/** The frame around every page: navigation, content and footer. */
export function AppLayout() {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </div>
  );
}
