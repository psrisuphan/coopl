import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import type { Field } from "@/models/documents/Field";
import { TextField } from "@/shared/components/Field/TextField";
import { Icon } from "@/shared/components/Icon/Icon";
import { FormField } from "./FormField";
import styles from "./WorkPlan.module.css";

type RowControls = NonNullable<DocumentEditor["sections"][number]["controls"]>;

function Actions({ row, size, named }: { row: RowControls; size: number; named: boolean }) {
  return (
    <div className={styles.actions}>
      {size > 1 && (
        <>
          <button type="button" data-move="up" disabled={!row.index} onClick={() => row.step(-1)}>
            ↑ เลื่อนขึ้น
          </button>
          <button type="button" data-move="down" disabled={row.index === size - 1} onClick={() => row.step(1)}>
            ↓ เลื่อนลง
          </button>
        </>
      )}
      {row.canInsert && (
        <button type="button" onClick={row.insert}>
          <Icon name="add_row" /> แทรกบรรทัดคั่นด้านบน
        </button>
      )}
      {row.separator && named && (
        <button type="button" onClick={row.convert}>
          <Icon name="format_list_numbered" /> เปลี่ยนเป็นงาน
        </button>
      )}
      <button type="button" className={styles.remove} onClick={row.remove}>
        <Icon name="delete" /> {row.separator ? "ลบบรรทัดคั่น" : "ลบงาน"}
      </button>
    </div>
  );
}

interface WorkPlanProps {
  editor: DocumentEditor;
  onFocusField: (field: Field) => void;
}

export function WorkPlan({ editor, onFocusField }: WorkPlanProps) {
  const plan = editor.workPlan;
  const full = plan.size === plan.limit;
  return (
    <section className={styles.plan} aria-label="แผนปฏิบัติงาน">
      <header className={styles.header}>
        <h2>แผนปฏิบัติงาน</h2>
        <span>{plan.size} / {plan.limit} แถว</span>
      </header>
      <div ref={plan.listRef}>
        {editor.sections.map(({ title, rows, controls: row }) => {
          if (!row) return null;
          const text = editor.valueOf(row.topic.key);
          return (
            <section
              key={row.index}
              className={styles.slot}
              data-plan-row={row.index}
              data-dragging={row.dragging || undefined}
              data-drop={row.drop}
              aria-label={title}
              onFocus={() => onFocusField(row.topic)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && row.open) row.toggle();
              }}
            >
              <div className={styles.card} data-separator={row.separator || undefined}>
                <div className={styles.heading}>
                  {plan.size > 1 && (
                    <span className={styles.grip} title="ลากเพื่อย้ายแถว" onPointerDown={row.start}>
                      <span aria-hidden="true" />
                    </span>
                  )}
                  <h3>{title}</h3>
                  <button type="button" aria-expanded={row.open} onClick={row.toggle}>
                    จัดการ <Icon name="expand_more" />
                  </button>
                </div>
                {row.open && <Actions row={row} named={!!text} size={plan.size} />}
                <div className={styles.topic}>
                  <TextField
                    label={row.separator ? row.topic.label : title}
                    placeholder={row.separator ? "เว้นว่างหรือพิมพ์ชื่อกลุ่ม" : "เช่น ออกแบบหน้าจอเข้าสู่ระบบ"}
                    value={text}
                    maxLength={row.topic.maxChars}
                    error={editor.errorOf(row.topic.key)}
                    onChange={(value) => editor.changeValue(row.topic.key, value)}
                  />
                </div>
                {!row.separator && (
                  <div className={styles.weeks}>
                    {rows.flat().filter((field) => field !== row.topic).map((field) => (
                      <FormField key={field.key} field={field} editor={editor} />
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {full ? <p className={styles.limit}>ครบ {plan.limit} แถวแล้ว</p> : (
        <div className={styles.add}>
          <button type="button" onClick={plan.addTask}>+ เพิ่มงาน</button>
          <button type="button" onClick={plan.addSeparator}><Icon name="add_row" /> เพิ่มบรรทัดคั่น</button>
        </div>
      )}
    </section>
  );
}
