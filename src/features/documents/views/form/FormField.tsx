import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import type { Field } from "@/models/documents/Field";
import { SelectField } from "@/shared/components/Field/SelectField";
import { TextField } from "@/shared/components/Field/TextField";
import { RadioList } from "@/shared/components/RadioList/RadioList";
import { InkPicker } from "./InkPicker";
import { PictureField } from "./PictureField";

interface FormFieldProps {
  field: Field;
  editor: DocumentEditor;
}

/** The right control for one field of the form. */
export function FormField({ field, editor }: FormFieldProps) {
  const { key, label, kind, maxChars, options = [] } = field;
  const control = {
    label,
    value: editor.valueOf(key),
    error: editor.errorOf(key),
    onChange: (value: string) => editor.changeValue(key, value),
  };

  switch (kind) {
    case "text":
    case "date":
      return <TextField {...control} type={kind} maxLength={maxChars} />;
    case "textarea":
      return <TextField {...control} type="multiline" maxLength={maxChars} />;
    case "select":
      return <SelectField {...control} options={options} />;
    case "choice":
      return <RadioList {...control} options={options} />;
    case "ink":
      return <InkPicker {...control} value={editor.inkOf(key)} isLabelVisible />;
    case "image":
      return (
        <PictureField
          label={label}
          error={control.error}
          hasPicture={editor.hasPicture(key)}
          onAdd={(file) => editor.addPicture(key, file)}
          onRemove={() => editor.removePicture(key)}
        />
      );
  }
}
