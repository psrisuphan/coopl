import type { ReactNode } from "react";
import { useEntriesController } from "@/controllers/dailyLog/useEntriesController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { Button } from "@/shared/components/Button/Button";
import { Loading } from "@/shared/components/Loading/Loading";
import { Notice } from "@/shared/components/Notice/Notice";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { useLanguage } from "@/shared/i18n/languageContext";

interface EntriesGateProps {
  ownerId: string;
  children: (log: DailyLog) => ReactNode;
  /** A page-shaped placeholder to show while entries load. */
  loading?: ReactNode;
}

/** Loads the owner's entries, then shows the content that needs them. */
export function EntriesGate({ ownerId, children, loading }: EntriesGateProps) {
  const state = useEntriesController(ownerId);
  const { t } = useLanguage();

  switch (state.status) {
    case "loading":
      return loading ?? <Loading label={t("log.loading")} />;
    case "failed":
      return (
        <PageBody>
          <Notice tone="error">
            {t("log.loadFailed")}
            <Button variant="quiet" onClick={state.retry}>
              {t("log.retry")}
            </Button>
          </Notice>
        </PageBody>
      );
    case "ready":
      return children(state.log);
  }
}
