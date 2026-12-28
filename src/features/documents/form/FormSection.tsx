import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import type { Field } from "@/models/documents/Field";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { FormField } from "./FormField";
import styles from "./FormSection.module.css";

interface FormSectionProps {
  title: string;
  rows: Field[][];
  editor: DocumentEditor;
  onFocusField: (field: Field) => void;
}

/** A titled group of fields. */
export function FormSection({ title, rows, editor, onFocusField }: FormSectionProps) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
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
