import type { useDraftController } from "@/controllers/documents/useDraftController";
import { Button } from "@/shared/components/Button/Button";
import styles from "./DraftBar.module.css";

type Props = ReturnType<typeof useDraftController>["controls"] & { onDelete(): void };

export function DraftBar({ persistent, restored, error, canDelete, toggle, onDelete, cloud }: Props) {
  const conflict = cloud?.phase === "conflict";
  const failed = cloud?.phase === "failed";
  const message = failed ? "ซิงก์ไม่ได้"
    : cloud?.phase === "saving" ? "กำลังซิงก์…"
    : conflict && cloud.deleted ? "ร่างในบัญชีถูกลบแล้ว"
    : cloud?.choose ? "ร่างในบัญชีต่างจากร่างนี้"
    : cloud?.active ? "ซิงก์แล้ว"
    : restored ? "เปิดร่างเดิมแล้ว" : "";

  return (
    <div className={styles.bar}>
      {!cloud?.active && (
        <label>
          <input type="checkbox" checked={persistent} onChange={toggle} />
          เก็บร่างไว้ในเครื่องนี้
        </label>
      )}
      {cloud && !cloud.choose && (
        <label>
          <input type="checkbox" checked={cloud.active} onChange={cloud.toggle}
            disabled={cloud.phase !== "ready"} />
          ซิงก์ร่างกับบัญชี
        </label>
      )}
      <span role="status">{[error, message].filter(Boolean).join(" · ")}</span>
      {failed && <Button variant="quiet" onClick={cloud.retry}>ลองอีกครั้ง</Button>}
      {cloud?.choose && (
        <div className={styles.choices}>
          <Button variant="secondary" onClick={cloud.choose}>
            {cloud.deleted ? "ทิ้งร่างนี้" : "ใช้ร่างในบัญชี"}
          </Button>
          <Button variant="secondary" onClick={cloud.toggle}>ซิงก์ร่างนี้</Button>
        </div>
      )}
      {canDelete && !conflict && (
        <Button variant="quiet" icon="delete" onClick={() => {
          if (cloud?.active || window.confirm("ลบร่างและคืนค่าเริ่มต้นของแบบฟอร์มนี้?")) onDelete();
        }}>{cloud?.choose ? "ลบร่างในเครื่อง" : "ลบร่าง"}</Button>
      )}
    </div>
  );
}
