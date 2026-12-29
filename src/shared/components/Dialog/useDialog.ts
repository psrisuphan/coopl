import { useEffect, useRef, type MouseEvent } from "react";

interface DialogOptions {
  busy: boolean;
  onClose: () => void;
}

/** Opens a <dialog> over the page and closes it from the backdrop. */
export function useDialog({ busy, onClose }: DialogOptions) {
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

  function onClick(event: MouseEvent<HTMLDialogElement>) {
    if (busy || event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const outside = event.clientX < rect.left
      || event.clientX > rect.right
      || event.clientY < rect.top
      || event.clientY > rect.bottom;
    if (outside) onClose();
  }

  return { dialogRef, onClick };
}
