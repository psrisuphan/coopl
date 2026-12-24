import { useRef } from "react";

/** The hidden file input of a picture field. */
export function usePictureFieldController(onAdd: (file: File) => void) {
  const inputRef = useRef<HTMLInputElement>(null);

  return {
    inputRef,
    choosePicture: () => inputRef.current?.click(),
    handleFiles() {
      const input = inputRef.current;
      const file = input?.files?.[0];
      if (file) onAdd(file);
      if (input) input.value = ""; // so that choosing the same file again still counts
    },
  };
}
