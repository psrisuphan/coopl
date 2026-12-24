const images = import.meta.glob<string>("../../assets/pt*.svg", {
  eager: true,
  import: "default",
});

/** Illustration of a document, by its id. */
export function documentArt(id: string): string {
  return images[`../../assets/${id}.svg`] ?? "";
}
