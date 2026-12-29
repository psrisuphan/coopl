import type { EntryStatus } from "@/models/dailyLog/Entry";
import { STATUSES, statusLabel } from "@/rules/dailyLog/entries";
import type { Language } from "@/shared/i18n/Language";
import type { IconName } from "@/shared/models/IconName";
import type { Option } from "@/shared/models/Option";

const STATUS_ICONS: Record<EntryStatus, IconName> = {
  working: "work",
  leave: "beach_access",
  public_holiday: "flag",
};

/** The statuses as options of a control, in the interface language. */
export function statusOptions(language: Language): Option<EntryStatus>[] {
  return STATUSES.map((status) => ({
    value: status,
    label: statusLabel(status, language),
    icon: STATUS_ICONS[status],
  }));
}
