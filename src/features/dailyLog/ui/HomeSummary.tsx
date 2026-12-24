import { Link } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import type { LogOwner } from "../domain/owner";
import { ProgressSummary } from "./ProgressSummary";
import { WithEntries } from "./WithEntries";

/** The owner's progress, for the home page. */
export function HomeSummary({ owner }: { owner: LogOwner }) {
  return (
    <WithEntries owner={owner}>
      {(log) => (
        <>
          <ProgressSummary period={owner.period} entries={log.entries} />
          <Link to={ROUTES.dailyLog}>เปิดบันทึกงานรายวัน</Link>
        </>
      )}
    </WithEntries>
  );
}
