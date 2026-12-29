import type { Day } from "@/shared/lib/days";

/** A saved entry translated into the fields of CPE-PT-02. */
export interface LogRecord {
  day: Day;
  description: string;
  working: boolean;
  statusOnly?: boolean;
  hours?: string;
  issues?: string;
}

export interface LogDetails {
  name: string;
  studentId: string;
  year: string;
  workplace: string;
  supervisor: string;
  position: string;
  hours: string;
}

export interface LogRow {
  day: Day;
  description: string;
  hours: string;
  issues: string;
}

export type LogEdits = Record<Day, Partial<Omit<LogRow, "day">>>;
