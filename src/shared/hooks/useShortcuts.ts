import { useEffect, useEffectEvent } from "react";

const TYPING_SELECTOR = "input, textarea, select, [contenteditable]";

/** Whether a key press is meant for a form control, a dialog or the browser. */
function isForSomethingElse(event: KeyboardEvent): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey) return true;
  if (document.querySelector("dialog[open]")) return true;
  return event.target instanceof Element && event.target.matches(TYPING_SELECTOR);
}

/** Runs an action when its key is pressed. Keys are named as in `event.code`. */
export function useShortcuts(shortcuts: Record<string, () => void>): void {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    const action = shortcuts[event.code];
    if (!action || isForSomethingElse(event)) return;
    event.preventDefault();
    action();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);
}
