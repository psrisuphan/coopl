import type { ReactNode } from "react";
import { useEntriesController } from "@/controllers/dailyLog/useEntriesController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { Button } from "@/shared/components/Button/Button";
import { Loading } from "@/shared/components/Loading/Loading";
import { Notice } from "@/shared/components/Notice/Notice";
import { PageBody } from "@/shared/components/PageBody/PageBody";

interface EntriesGateProps {
  ownerId: string;
  children: (log: DailyLog) => ReactNode;
}

/** Loads the owner's entries, then shows the content that needs them. */
export function EntriesGate({ ownerId, children }: EntriesGateProps) {
  const state = useEntriesController(ownerId);

  switch (state.status) {
    case "loading":
      return <Loading label="กำลังโหลดบันทึก…" />;
    case "failed":
      return (
        <PageBody>
          <Notice tone="error">
            โหลดบันทึกไม่สำเร็จ ลองตรวจสอบการเชื่อมต่ออินเทอร์เน็ต
            <Button variant="quiet" onClick={state.retry}>
              ลองอีกครั้ง
            </Button>
          </Notice>
        </PageBody>
      );
    case "ready":
      return children(state.log);
  }
}
