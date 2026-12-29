import { usePictureFieldController } from "@/controllers/documents/usePictureFieldController";
import { Button } from "@/shared/components/Button/Button";
import { useLanguage } from "@/shared/i18n/languageContext";
import { LabelledControl } from "@/shared/components/Field/LabelledControl";
import styles from "./PictureField.module.css";

interface PictureFieldProps {
  label: string;
  hasPicture: boolean;
  onAdd: (file: File) => void;
  onRemove: () => void;
  error?: string;
}

export function PictureField(props: PictureFieldProps) {
  const { label, hasPicture, onAdd, onRemove, error } = props;
  const { t } = useLanguage();
  const { inputRef, choosePicture, handleFiles } = usePictureFieldController(onAdd);

  return (
    <LabelledControl label={label} error={error}>
      {({ id, "aria-describedby": describedBy }) => (
        <div className={styles.row}>
          {/* The browser's own file button is hidden: its text is not in Thai. */}
          <input
            ref={inputRef}
            hidden
            type="file"
            accept="image/png,image/jpeg"
            onChange={handleFiles}
          />
          <Button
            id={id}
            variant="secondary"
            icon="add_photo_alternate"
            aria-describedby={describedBy}
            onClick={choosePicture}
          >
            {hasPicture ? t("docs.form.upload.change") : t("docs.form.upload.choose")}
          </Button>
          {hasPicture && (
            <Button variant="quiet" icon="delete" onClick={onRemove}>
              {t("docs.form.upload.remove")}
            </Button>
          )}
        </div>
      )}
    </LabelledControl>
  );
}
