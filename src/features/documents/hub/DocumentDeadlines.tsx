import { Link } from "react-router";
import { useDocumentHubController } from "@/controllers/documents/useDocumentHubController";
import { upcomingDeadlines } from "@/rules/documents/submissions";
import { Icon } from "@/shared/components/Icon/Icon";
import { ROUTES } from "@/shared/config/routes";
import { formatShortThaiDate } from "@/shared/lib/thaiDate";
import styles from "./DocumentDeadlines.module.css";

export function DocumentDeadlines({ ownerId }: { ownerId?: string }) {
  const { rows } = useDocumentHubController(ownerId);
  const deadlines = upcomingDeadlines(rows);
  if (!deadlines.length) return null;

  return (
    <nav className={styles.panel} aria-label="กำหนดส่งเอกสาร">
      <header>
        <h2><Icon name="calendar_month" />กำหนดส่งเอกสาร</h2>
        <Link to={ROUTES.documents}>ดูทั้งหมด ({deadlines.length})</Link>
      </header>
      {deadlines.slice(0, 3).map(({ id, code, title, deadline, hint, overdue, to }) => (
        <Link key={id} to={to} className={styles.row} data-overdue={overdue}>
          <time dateTime={deadline}>{formatShortThaiDate(deadline)}</time>
          <span><b>{code}</b> {title}</span>
          <strong>{hint}</strong>
          <Icon name="chevron_right" />
        </Link>
      ))}
    </nav>
  );
}
