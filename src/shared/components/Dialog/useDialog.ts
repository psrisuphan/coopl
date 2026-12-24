import { useEffect, useRef } from "react";

/** Opens a <dialog> over the page as soon as it is rendered. */
export function useDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return dialogRef;
}
