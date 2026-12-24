import { Dialog } from "@/shared/components/Dialog/Dialog";
import type { SignedInAccount } from "../../models/Account";
import { ProfileForm } from "./ProfileForm";

interface ProfileDialogProps {
  account: SignedInAccount;
  onClose: () => void;
}

export function ProfileDialog({ account, onClose }: ProfileDialogProps) {
  return (
    <Dialog title="แก้ไขโปรไฟล์" onClose={onClose}>
      <ProfileForm account={account} onSaved={onClose} />
    </Dialog>
  );
}
