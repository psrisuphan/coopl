import type { IconName } from "@/shared/models/IconName";
import styles from "./Icon.module.css";
import { iconUrl } from "./iconUrls";

/** A decorative icon in the colour and size of the text around it. */
export function Icon({ name }: { name: IconName }) {
  return (
    <span
      aria-hidden="true"
      className={styles.icon}
      style={{ maskImage: `url("${iconUrl(name)}")` }}
    />
  );
}
