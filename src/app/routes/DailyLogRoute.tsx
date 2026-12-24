import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { AccountGate } from "@/features/account/views/gate/AccountGate";
import type { DailyLog } from "@/features/dailyLog/models/DailyLog";
import type { LogOwner } from "@/features/dailyLog/models/LogOwner";
import { EntriesGate } from "@/features/dailyLog/views/gate/EntriesGate";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./toLogOwner";

interface DailyLogRouteProps {
  page: ComponentType<{ owner: LogOwner; log: DailyLog }>;
}

/** Opens a page of the daily log for the signed-in user. */
export function DailyLogRoute({ page: Page }: DailyLogRouteProps) {
  return (
    <AccountGate>
      {({ profile }) => {
        const owner = toLogOwner(profile);
        if (!owner) return <Navigate to={ROUTES.setup} replace />;
        return (
          <EntriesGate ownerId={owner.id}>{(log) => <Page owner={owner} log={log} />}</EntriesGate>
        );
      }}
    </AccountGate>
  );
}
