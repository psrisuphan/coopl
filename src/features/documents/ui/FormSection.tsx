import { FieldGroup } from "@/shared/ui/FieldGroup";
import type { DocumentEditor } from "../controllers/useDocumentForm";
import type { Field, Section } from "../domain/types";
import { FormField } from "./FormField";
import styles from "./FormSection.module.css";

interface FormSectionProps {
  section: Section;
  editor: DocumentEditor;
  onFocusField: (field: Field) => void;
}

/** An `inline` field shares the row of the field before it. */
function groupIntoRows(fields: Field[]): Field[][] {
  const rows: Field[][] = [];
  for (const field of fields) {
    const previousRow = rows.at(-1);
    if (field.inline && previousRow) previousRow.push(field);
    else rows.push([field]);
  }
  return rows;
}

export function FormSection({ section, editor, onFocusField }: FormSectionProps) {
  return (
    <FieldGroup title={section.title}>
      {groupIntoRows(section.fields).map((row) => (
        <div key={row[0]?.key} className={styles.row}>
          {row.map((field) => (
            <div key={field.key} onFocus={() => onFocusField(field)}>
              <FormField field={field} editor={editor} />
            </div>
          ))}
        </div>
      ))}
    </FieldGroup>
  );
}
