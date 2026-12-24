import { FieldGroup } from "@/shared/ui/FieldGroup";
import { TextField } from "@/shared/ui/TextField";
import type { Field, FieldProblem, FormValues, Section } from "../domain/types";
import styles from "./FormSection.module.css";

const PROBLEM_MESSAGES: Record<FieldProblem, string> = {
  "too-long": "ข้อความยาวเกินช่องในฟอร์ม จึงยังไม่ถูกใส่ลงเอกสาร",
  "unsupported-character": "มีอักขระที่ฟอนต์ของเอกสารไม่รองรับ จึงยังไม่ถูกใส่ลงเอกสาร",
};

interface FormSectionProps {
  section: Section;
  values: FormValues;
  problems: Record<string, FieldProblem>;
  onChange: (key: string, value: string) => void;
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

export function FormSection({ section, values, problems, onChange }: FormSectionProps) {
  function renderField({ key, label, maxChars }: Field) {
    const problem = problems[key];
    return (
      <TextField
        key={key}
        label={label}
        value={values[key] ?? ""}
        maxLength={maxChars ?? undefined}
        error={problem && PROBLEM_MESSAGES[problem]}
        onChange={(value) => onChange(key, value)}
      />
    );
  }

  return (
    <FieldGroup title={section.title}>
      {groupIntoRows(section.fields).map((row) => (
        <div key={row[0]?.key} className={styles.row}>
          {row.map(renderField)}
        </div>
      ))}
    </FieldGroup>
  );
}
