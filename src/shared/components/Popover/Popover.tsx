import type { ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import styles from "./Popover.module.css";
import { usePopover } from "./usePopover";

interface PopoverProps {
  /** Text of the heading that opens it. */
  title: string;
  children: (close: () => void) => ReactNode;
}

/** A heading that opens a small window below it. */
export function Popover({ title, children }: PopoverProps) {
  const { isOpen, containerRef, toggle, close } = usePopover();

  return (
    <div ref={containerRef} className={styles.container}>
      <h2>
        <button type="button" className={styles.trigger} aria-expanded={isOpen} onClick={toggle}>
          {title}
          <Icon name="expand_more" />
        </button>
      </h2>
      {isOpen && <div className={styles.content}>{children(close)}</div>}
    </div>
  );
}
