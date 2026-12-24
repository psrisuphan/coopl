import { LabelledControl } from "./LabelledControl";

const MULTILINE_ROWS = 8;

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "date" | "multiline";
  maxLength?: number;
}

export function TextField({
  label,
  value,
  onChange,
  error,
  type = "text",
  maxLength,
}: TextFieldProps) {
  return (
    <LabelledControl label={label} error={error}>
      {(controlProps) => {
        const inputProps = { ...controlProps, value, maxLength };
        return type === "multiline" ? (
          <textarea
            {...inputProps}
            rows={MULTILINE_ROWS}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <input
            {...inputProps}
            type={type}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      }}
    </LabelledControl>
  );
}
