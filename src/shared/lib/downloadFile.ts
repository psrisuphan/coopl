/** Safari still reads the file shortly after the click, so do not revoke at once. */
const REVOKE_DELAY_MS = 60_000;

/** Ask the browser to save `content` as a file. */
export function downloadFile(content: Blob, fileName: string): void {
  const url = URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
