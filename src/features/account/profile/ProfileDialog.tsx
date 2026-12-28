import type { SignedInAccount } from "@/models/account/Account";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { ProfileForm } from "./ProfileForm";

interface ProfileDialogProps {
  account: SignedInAccount;
  focusCompany?: boolean;
  onClose: () => void;
}

export function ProfileDialog({ account, focusCompany, onClose }: ProfileDialogProps) {
  return (
    <Dialog title="แก้ไขโปรไฟล์" onClose={onClose}>
      <ProfileForm key={account.profile.id} focusCompany={focusCompany} account={account} onSaved={onClose} />
    </Dialog>
  );
}
