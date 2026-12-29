import type { ReactNode } from "react";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ConfirmDialog } from "./ConfirmDialog";
import { ConfirmContext } from "./confirmContext";
import { useConfirmController } from "./useConfirmController";

/** Provides one shared confirmation window to every page. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const { pending, confirm, accept, cancel } = useConfirmController();
  const { t } = useLanguage();
  return (
    <ConfirmContext value={confirm}>
      {children}
      {pending && (
        <ConfirmDialog
          title={pending.title}
          message={pending.message}
          confirmLabel={pending.confirmLabel ?? t("common.confirm")}
          cancelLabel={pending.cancelLabel ?? t("common.cancel")}
          tone={pending.tone}
          onConfirm={accept}
          onCancel={cancel}
        />
      )}
    </ConfirmContext>
  );
}
