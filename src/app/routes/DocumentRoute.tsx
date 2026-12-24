import { useParams } from "react-router";
import { useAccount } from "@/features/account/controllers/accountContext";
import { studentName } from "@/features/account/rules/profileRules";
import { isFormId } from "@/features/documents/models/FormId";
import { DocumentFormPage } from "@/features/documents/views/form/DocumentFormPage";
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
  return <DocumentFormPage key={id} formId={id} student={student} />;
}
