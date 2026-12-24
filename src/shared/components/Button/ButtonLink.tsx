import { Link, type LinkProps } from "react-router";
import type { IconName } from "@/shared/models/IconName";
import { Icon } from "../Icon/Icon";
import styles from "./Button.module.css";

interface ButtonLinkProps extends LinkProps {
  icon: IconName;
}

/** A link that looks like the main button, for the next step on a page. */
export function ButtonLink({ icon, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={`${styles.button} ${styles.primary}`} {...props}>
      <Icon name={icon} />
      {children}
    </Link>
  );
}
