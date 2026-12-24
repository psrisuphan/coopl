import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { AccountGate } from "@/features/account/ui/AccountGate";
import type { LogOwner } from "@/features/dailyLog/domain/owner";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./logOwner";

/** Opens a page of the daily log for the signed-in user. */
export function DailyLogRoute({ page: Page }: { page: ComponentType<{ owner: LogOwner }> }) {
  return (
    <AccountGate title="บันทึกงานรายวัน" reason="เข้าสู่ระบบเพื่อบันทึกและดูงานรายวันของคุณ">
      {({ profile }) => {
        const owner = toLogOwner(profile);
        return owner ? <Page owner={owner} /> : <Navigate to={ROUTES.profile} replace />;
      }}
    </AccountGate>
  );
}
