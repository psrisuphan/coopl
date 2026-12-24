import { Link } from "react-router";
import { Icon } from "../Icon/Icon";
import styles from "./BackLink.module.css";

/** A way back to the page above this one. */
export function BackLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className={styles.link}>
      <Icon name="arrow_back" />
      {children}
    </Link>
  );
}
