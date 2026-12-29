import { useProfileFormController } from "@/controllers/account/useProfileFormController";
import type { SignedInAccount } from "@/models/account/Account";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ProfileForm } from "./ProfileForm";

interface ProfileDialogProps {
  account: SignedInAccount;
  focusCompany?: boolean;
  onClose: () => void;
}

export function ProfileDialog({ account, focusCompany, onClose }: ProfileDialogProps) {
  const form = useProfileFormController(account, onClose, focusCompany ? "company" : "internship");
  const { t } = useLanguage();
  return (
    <Dialog
      title={t("account.profile.title")}
      onClose={form.requestClose}
      busy={form.isSaving}
      confirmClose={form.hasUnsavedChanges}
      wide={!form.isFirstTime}
    >
      <ProfileForm form={form} />
    </Dialog>
  );
}
