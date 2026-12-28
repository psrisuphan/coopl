import { useEffect, useRef } from "react";

/** Opens a <dialog> over the page as soon as it is rendered. */
export function useDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Inputs inside a closed native dialog cannot receive focus during mounting.
    const firstInput = dialog.querySelector<HTMLInputElement>("[data-initial-focus] input");
    firstInput?.focus({ preventScroll: true });
    firstInput?.scrollIntoView({ block: "center" });
  }, []);

  return dialogRef;
}
