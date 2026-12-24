import { Link, NavLink } from "react-router";
import { AccountCard } from "@/features/account/views/card/AccountCard";
import { Icon } from "@/shared/components/Icon/Icon";
import { ROUTES } from "@/shared/config/routes";
import styles from "./Sidebar.module.css";
import { useNavigationController } from "./useNavigationController";

/** Dark navigation beside the page. On phones it sits above it. */
export function Sidebar() {
  const { title, links, isHub } = useNavigationController();

  return (
    <div data-no-print className={styles.sidebar}>
      <p className={styles.title}>{title}</p>
      {!isHub && (
        <Link to={ROUTES.home} className={styles.back}>
          <Icon name="arrow_back" />
          กลับ Central Hub
        </Link>
      )}
      <nav aria-label={title} className={styles.links}>
        {links.map(({ label, icon, to, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon name={icon} />
            {label}
          </NavLink>
        ))}
      </nav>
      <AccountCard />
    </div>
  );
}
