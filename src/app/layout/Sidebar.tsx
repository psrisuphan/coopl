import { Link, NavLink } from "react-router";
import mark from "@/shared/assets/art/coopl.svg";
import { AccountCard } from "@/features/account/card/AccountCard";
import { Icon } from "@/shared/components/Icon/Icon";
import { ROUTES } from "@/shared/config/routes";
import styles from "./Sidebar.module.css";
import { useNavigationController } from "./useNavigationController";

export function Sidebar({ mobile }: { mobile: boolean }) {
  const { title, links, isHub, drawer, openMenu, closeMenu } = useNavigationController();
  const brand = (
    <Link className={styles.brand} to={ROUTES.home} aria-label="Coopl หน้าหลัก">
      <img src={mark} alt="" />
      coopl
    </Link>
  );
  const navigation = (
    <div data-no-print className={styles.sidebar}>
      <div className={styles.title}>
        {brand}
        {mobile && (
          <button
            type="button"
            className={styles.icon}
            aria-label="ปิดเมนู"
            onClick={closeMenu}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {!isHub && (
        <Link to={ROUTES.home} className={styles.back}>
          <Icon name="arrow_back" />
          กลับหน้าหลัก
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

  if (!mobile) return navigation;

  return (
    <header data-no-print className={styles.bar}>
      <button
        type="button"
        className={styles.icon}
        aria-label="เปิดเมนู"
        aria-haspopup="dialog"
        onClick={openMenu}
      >
        <Icon name="menu" />
      </button>
      {isHub ? brand : <strong>{title}</strong>}
      {!isHub && (
        <Link to={ROUTES.home} className={styles.icon} aria-label="กลับหน้าหลัก">
          <Icon name="home" />
        </Link>
      )}
      <dialog
        ref={drawer}
        className={styles.drawer}
        aria-label="เมนู"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {navigation}
      </dialog>
    </header>
  );
}
