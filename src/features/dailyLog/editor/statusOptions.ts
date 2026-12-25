import type { EntryStatus } from "@/models/dailyLog/Entry";
import { STATUS_LABELS, STATUSES } from "@/rules/dailyLog/entries";
import type { IconName } from "@/shared/models/IconName";
import type { Option } from "@/shared/models/Option";

const STATUS_ICONS: Record<EntryStatus, IconName> = {
  working: "work",
  leave: "beach_access",
  public_holiday: "flag",
};

/** The statuses as options of a control. */
export const STATUS_OPTIONS: Option<EntryStatus>[] = STATUSES.map((status) => ({
  value: status,
  label: STATUS_LABELS[status],
  icon: STATUS_ICONS[status],
}));
