import type { ReactNode } from "react";
import type { IconName } from "@/shared/models/IconName";
import { Icon } from "../Icon/Icon";
import styles from "./Notice.module.css";

interface NoticeProps {
  tone: "success" | "warning" | "error";
  children: ReactNode;
}

const ICONS: Record<NoticeProps["tone"], IconName> = {
  success: "check_circle",
  warning: "warning",
  error: "warning",
};

/** A message about something that just happened. */
export function Notice({ tone, children }: NoticeProps) {
  return (
    <div role={tone === "success" ? "status" : "alert"} className={styles.notice} data-kind={tone}>
      <Icon name={ICONS[tone]} />
      <div>{children}</div>
    </div>
  );
}
