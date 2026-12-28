import { useProfileFormController } from "@/controllers/account/useProfileFormController";
import type { SignedInAccount } from "@/models/account/Account";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { ProfileForm } from "./ProfileForm";

interface ProfileDialogProps {
  account: SignedInAccount;
  focusSection?: "company" | "schedule";
  onClose: () => void;
}

export function ProfileDialog({ account, focusSection, onClose }: ProfileDialogProps) {
  const form = useProfileFormController(account, onClose);
  return (
    <Dialog title="แก้ไขโปรไฟล์" onClose={onClose} busy={form.isSaving}>
      <ProfileForm focusSection={focusSection} form={form} />
    </Dialog>
  );
}
