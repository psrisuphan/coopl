import type { Stat } from "@/shared/models/Stat";

/** Progress of the internship in words, ready to show. */
export interface ProgressSummary {
  stats: Stat[];
  percent: number;
  today: {
    tone: "done" | "todo" | "off";
    text: string;
  };
  /** What the main button on the home page says. */
  nextStep: string;
}
