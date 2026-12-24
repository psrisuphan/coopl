import { useParams } from "react-router";
import { useAccount } from "@/features/account/controllers/AccountProvider";
import { studentName } from "@/features/account/domain/profile";
import { isFormId } from "@/features/documents/domain/types";
import { DocumentPage } from "@/features/documents/ui/DocumentPage";
import { NotFoundPage } from "./NotFoundPage";

/** Opens the document named in the address, if this site can fill it in. */
export function DocumentRoute() {
  const { id } = useParams();
  const account = useAccount();
  if (!isFormId(id)) return <NotFoundPage />;

  const student =
    account.status === "signed-in"
      ? { name: studentName(account.profile), studentId: account.profile.studentId }
      : undefined;
  // The key gives each document its own state when moving between them.
  return <DocumentPage key={id} formId={id} student={student} />;
}
