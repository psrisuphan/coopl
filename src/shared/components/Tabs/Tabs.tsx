import { NavLink } from "react-router";
import styles from "./Tabs.module.css";

interface TabsProps {
  label: string;
  tabs: { label: string; to: string }[];
}

/** Links between pages that belong together. */
export function Tabs({ label, tabs }: TabsProps) {
  return (
    <nav data-no-print aria-label={label} className={styles.tabs}>
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end replace>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
