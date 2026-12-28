import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import type { Field } from "@/models/documents/Field";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { Icon } from "@/shared/components/Icon/Icon";
import { FormField } from "./FormField";
import styles from "./FormSection.module.css";

interface FormSectionProps {
  title: string;
  rows: Field[][];
  controls: DocumentEditor["sections"][number]["controls"];
  editor: DocumentEditor;
  onFocusField: (field: Field) => void;
}

/** A titled group of fields. */
export function FormSection({ title, rows, controls, editor, onFocusField }: FormSectionProps) {
  return (
    <section
      className={styles.section}
      data-plan-row={controls?.index}
      data-dragging={controls?.dragging || undefined}
      data-drop={controls?.drop}
    >
      {controls ? (
        <div className={styles.heading} onFocus={() => onFocusField(controls.topic)}>
          <span className={styles.grip} title="ลากเพื่อย้ายหัวข้องาน" onPointerDown={controls.start}>
            <span aria-hidden="true" />
          </span>
          <h2>{title}</h2>
          <button
            type="button"
            data-move="up"
            aria-label={`เลื่อนขึ้น ${title}`}
            disabled={controls.index === 0}
            onClick={(e) => controls.step(e.currentTarget, -1)}
          >
            <Icon name="expand_more" />
          </button>
          <button
            type="button"
            data-move="down"
            aria-label={`เลื่อนลง ${title}`}
            disabled={controls.last}
            onClick={(e) => controls.step(e.currentTarget, 1)}
          >
            <Icon name="expand_more" />
          </button>
        </div>
      ) : <h2>{title}</h2>}
      {rows.map((row) => (
        <FieldRow key={row[0]?.key}>
          {row.map((field) => (
            <div key={field.key} onFocus={() => onFocusField(field)}>
              <FormField field={field} editor={editor} />
            </div>
          ))}
        </FieldRow>
      ))}
    </section>
  );
}
