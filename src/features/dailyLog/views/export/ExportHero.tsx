import { PageHero } from "@/shared/components/PageHero/PageHero";
import heroArt from "../../assets/hero-export.svg";

/** The heading shared by the export pages. */
export function ExportHero() {
  return (
    <PageHero
      title="ส่งออก"
      note={{ icon: "download", text: "CSV · Excel · รายงานรายเดือน" }}
      tone="blue"
      art={heroArt}
    />
  );
}
