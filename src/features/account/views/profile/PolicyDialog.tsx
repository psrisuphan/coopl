import policy from "@/data/account/policy.json";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import styles from "./PolicyDialog.module.css";

interface PolicyDialogProps {
  onClose: () => void;
  /** Left out when the user has already agreed. */
  onAccept?: () => void;
}

export function PolicyDialog({ onClose, onAccept }: PolicyDialogProps) {
  return (
    <Dialog title="นโยบายการเก็บข้อมูลและข้อกำหนดการใช้งาน" onClose={onClose}>
      <div className={styles.policy}>
        {policy.sections.map(({ title, items }) => (
          <section key={title}>
            <h3>{title}</h3>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <p>{policy.note}</p>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          ปิด
        </Button>
        {onAccept && (
          <Button icon="check" onClick={onAccept}>
            ยอมรับ
          </Button>
        )}
      </div>
    </Dialog>
  );
}
