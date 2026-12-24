import type { ReactNode } from "react";
import { Button } from "@/shared/ui/Button";
import { useEntries, type DailyLog } from "../controllers/useEntries";
import type { LogOwner } from "../domain/owner";
import styles from "./WithEntries.module.css";

interface WithEntriesProps {
  owner: LogOwner;
  children: (log: DailyLog) => ReactNode;
}

/** Loads the owner's entries, then renders the content that needs them. */
export function WithEntries({ owner, children }: WithEntriesProps) {
  const state = useEntries(owner.id);

  switch (state.status) {
    case "loading":
      return (
        <p role="status" className={styles.message}>
          กำลังโหลดบันทึก…
        </p>
      );
    case "failed":
      return (
        <div role="alert" className={styles.message}>
          <p>โหลดบันทึกไม่สำเร็จ กรุณาตรวจการเชื่อมต่อ</p>
          <Button variant="outlined" onClick={state.retry}>
            ลองอีกครั้ง
          </Button>
        </div>
      );
    case "ready":
      return children(state.log);
  }
}
