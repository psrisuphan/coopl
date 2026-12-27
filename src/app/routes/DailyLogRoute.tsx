import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { AccountGate } from "@/features/account/gate/AccountGate";
import { EntriesGate } from "@/features/dailyLog/gate/EntriesGate";
import type { Profile } from "@/models/account/Profile";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./toLogOwner";

interface DailyLogRouteProps {
  page: ComponentType<{ owner: LogOwner; log: DailyLog; profile: Profile }>;
}

/** Opens a page of the daily log for the signed-in user. */
export function DailyLogRoute({ page: Page }: DailyLogRouteProps) {
  return (
    <AccountGate>
      {({ profile }) => {
        const owner = toLogOwner(profile);
        if (!owner) return <Navigate to={ROUTES.setup} replace />;
        return (
          <EntriesGate key={owner.id} ownerId={owner.id}>
            {(log) => <Page owner={owner} log={log} profile={profile} />}
          </EntriesGate>
        );
      }}
    </AccountGate>
  );
}
