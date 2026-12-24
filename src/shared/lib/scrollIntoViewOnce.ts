/** Use as a `ref` to bring an element into view when it appears. */
export function scrollIntoViewOnce(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: "center" });
}
