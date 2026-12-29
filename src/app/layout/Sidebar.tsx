import { Fragment } from "react";
import { Link, NavLink } from "react-router";
import mark from "@/shared/assets/art/coopl.svg";
import markOnDark from "@/shared/assets/art/coopl-light.svg";
import { AccountCard } from "@/features/account/card/AccountCard";
import { Icon } from "@/shared/components/Icon/Icon";
import { PreferenceToggles } from "@/shared/components/PreferenceToggles/PreferenceToggles";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./Sidebar.module.css";
import { useNavigationController } from "./useNavigationController";

export function Sidebar({ mobile }: { mobile: boolean }) {
  const { title, links, isHub, drawer, openMenu, closeMenu } = useNavigationController();
  const { t } = useLanguage();
  const brand = (
    <Link className={styles.brand} to={ROUTES.home} aria-label={t("app.homeAria")}>
      <img className={styles.markLight} src={mark} alt="" />
      <img className={styles.markDark} src={markOnDark} alt="" />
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
            aria-label={t("app.closeMenu")}
            onClick={closeMenu}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {!isHub && (
        <Link to={ROUTES.home} className={styles.back}>
          <Icon name="arrow_back" />
          {t("common.home")}
        </Link>
      )}
      <nav aria-label={title} className={styles.links}>
        {links.map(({ label, icon, to, end, hint }) => (
          <Fragment key={to}>
            <NavLink to={to} end={end} className={hint ? styles.hintLink : undefined}>
              <Icon name={icon} />
              {label}
            </NavLink>
            {hint && <p className={styles.hint}>{hint}</p>}
          </Fragment>
        ))}
      </nav>
      <div className={styles.preferences}>
        <PreferenceToggles />
        <AccountCard onProfileClose={closeMenu} />
      </div>
    </div>
  );

  if (!mobile) return navigation;

  return (
    <header data-no-print className={styles.bar}>
      <button
        type="button"
        className={styles.icon}
        aria-label={t("app.openMenu")}
        aria-haspopup="dialog"
        onClick={openMenu}
      >
        <Icon name="menu" />
      </button>
      {isHub ? brand : <strong>{title}</strong>}
      {!isHub && (
        <Link to={ROUTES.home} className={styles.icon} aria-label={t("common.home")}>
          <Icon name="home" />
        </Link>
      )}
      <dialog
        ref={drawer}
        className={styles.drawer}
        aria-label={t("app.menu")}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {navigation}
      </dialog>
    </header>
  );
}
