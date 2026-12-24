import type { ComponentProps } from "react";
import type { IconName } from "@/shared/models/IconName";
import { Icon } from "../Icon/Icon";
import styles from "./Button.module.css";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: "primary" | "secondary" | "quiet" | "danger";
  icon?: IconName;
}

export function Button({ variant = "primary", icon, children, ...props }: ButtonProps) {
  return (
    <button type="button" className={`${styles.button} ${styles[variant]}`} {...props}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
