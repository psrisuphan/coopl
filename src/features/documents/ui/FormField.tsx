import { RadioGroup } from "@/shared/ui/RadioGroup";
import { SelectField } from "@/shared/ui/SelectField";
import { TextField } from "@/shared/ui/TextField";
import type { DocumentEditor } from "../controllers/useDocumentForm";
import { DEFAULT_INK, isInkName } from "../domain/inks";
import type { Field, FieldProblem } from "../domain/types";
import styles from "./FormField.module.css";
import { InkPicker } from "./InkPicker";
import { PictureField } from "./PictureField";

const PROBLEM_MESSAGES: Record<FieldProblem, string> = {
  "too-long": "ข้อความยาวเกินช่องในฟอร์ม จึงยังไม่ถูกใส่ลงเอกสาร",
  "unsupported-character": "มีอักขระที่ฟอนต์ของเอกสารไม่รองรับ จึงยังไม่ถูกใส่ลงเอกสาร",
  "end-before-start": "สัปดาห์สิ้นสุดมาก่อนสัปดาห์เริ่มต้น จึงยังไม่ถูกใส่ลงเอกสาร",
  "unreadable-picture": "เปิดรูปนี้ไม่ได้ กรุณาใช้ไฟล์ PNG หรือ JPG",
};

interface FormFieldProps {
  field: Field;
  editor: DocumentEditor;
}

/** The right control for one field of the form. */
export function FormField({ field, editor }: FormFieldProps) {
  const { key, label, kind, maxChars, options = [] } = field;
  const problem = editor.problems[key];
  const shared = {
    label,
    value: editor.values[key] ?? "",
    error: problem && PROBLEM_MESSAGES[problem],
    onChange: (value: string) => editor.changeValue(key, value),
  };

  switch (kind) {
    case "text":
    case "date":
      return <TextField {...shared} type={kind} maxLength={maxChars} />;
    case "textarea":
      return <TextField {...shared} type="multiline" maxLength={maxChars} />;
    case "select":
      return <SelectField {...shared} options={options} />;
    case "choice":
      return (
        <div className={styles.group}>
          {label}
          <RadioGroup {...shared} options={options} />
        </div>
      );
    case "ink":
      return (
        <div className={styles.group}>
          {label}
          <InkPicker {...shared} value={isInkName(shared.value) ? shared.value : DEFAULT_INK} />
        </div>
      );
    case "image":
      return (
        <PictureField
          label={label}
          error={shared.error}
          hasPicture={key in editor.pictures}
          onAdd={(file) => editor.addPicture(key, file)}
          onRemove={() => editor.removePicture(key)}
        />
      );
  }
}
