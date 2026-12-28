import type { InternshipProgress } from "./InternshipProgress";
import type { Stat } from "@/shared/models/Stat";

/** Progress of the internship in words, ready to show. */
export interface ProgressSummary extends InternshipProgress {
  stats: Stat[];
  remainingWorkdays: number;
  workdayPercent: number | null;
  today: {
    tone: "done" | "todo" | "off";
    text: string;
  };
  /** What the main button on the home page says. */
  nextStep: string;
}
