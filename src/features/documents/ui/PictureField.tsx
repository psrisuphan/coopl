import { useRef } from "react";
import { Button } from "@/shared/ui/Button";
import { LabelledControl } from "@/shared/ui/LabelledControl";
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
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (file) onAdd(file);
    input.value = ""; // so that choosing the same file again still counts
  }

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
            onChange={(event) => handleFiles(event.target)}
          />
          <Button
            id={id}
            variant="outlined"
            aria-describedby={describedBy}
            onClick={() => inputRef.current?.click()}
          >
            {hasPicture ? "เปลี่ยนรูป" : "เลือกรูป"}
          </Button>
          {hasPicture && (
            <Button variant="quiet" onClick={onRemove}>
              ลบรูป
            </Button>
          )}
        </div>
      )}
    </LabelledControl>
  );
}
