/** Read a colour from tokens.css, for files that cannot use CSS variables. */
export function readColorToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
}
