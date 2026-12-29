/** Read a colour from tokens.css, for files that cannot use CSS variables. */
export function readColorToken(name: string): string {
  const root = document.documentElement;
  if (root.dataset.theme !== "dark") {
    return getComputedStyle(root).getPropertyValue(`--color-${name}`).trim();
  }

  // Exports keep the printed light palette even while the interface is dark.
  const probe = document.createElement("div");
  probe.dataset.theme = "light";
  probe.hidden = true;
  root.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(`--color-${name}`).trim();
  probe.remove();
  return value;
}
