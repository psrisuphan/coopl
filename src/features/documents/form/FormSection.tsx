import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import type { ContactPicker } from "@/models/documents/ContactPicker";
import type { Field } from "@/models/documents/Field";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { SelectField } from "@/shared/components/Field/SelectField";
import { FormField } from "./FormField";
import styles from "./FormSection.module.css";

interface FormSectionProps {
  title: string;
  rows: Field[][];
  editor: DocumentEditor;
  onFocusField: (field: Field) => void;
  contact?: ContactPicker;
}

/** A titled group of fields. */
export function FormSection({ title, rows, editor, onFocusField, contact }: FormSectionProps) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {contact && (
        <SelectField
          label={contact.label}
          value={contact.value}
          options={contact.options}
          onChange={contact.onChange}
        />
      )}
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
