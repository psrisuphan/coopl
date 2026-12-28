import { LabelledControl } from "./LabelledControl";

const MULTILINE_ROWS = 8;

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "date" | "multiline";
  autoFocus?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export function TextField({ label, error, type = "text", onChange, ...props }: TextFieldProps) {
  return (
    <LabelledControl label={label} error={error}>
      {(controlProps) =>
        type === "multiline" ? (
          <textarea
            {...controlProps}
            {...props}
            rows={MULTILINE_ROWS}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <input
            {...controlProps}
            {...props}
            type={type}
            onChange={(event) => onChange(event.target.value)}
          />
        )
      }
    </LabelledControl>
  );
}
