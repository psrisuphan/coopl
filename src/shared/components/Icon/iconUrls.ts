import type { IconName } from "@/shared/models/IconName";

const files = import.meta.glob<string>("../../assets/icons/*.svg", {
  eager: true,
  import: "default",
});

export function iconUrl(name: IconName): string {
  return files[`../../assets/icons/${name}.svg`] ?? "";
}
