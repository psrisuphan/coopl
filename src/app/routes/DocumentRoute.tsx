import { useParams } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import { DocumentFormPage } from "@/features/documents/form/DocumentFormPage";
import { isFormId } from "@/models/documents/FormId";
import { Loading } from "@/shared/components/Loading/Loading";
import { useLanguage } from "@/shared/i18n/languageContext";
import { documentStudent } from "./profileDefaults";
import { NotFoundPage } from "./NotFoundPage";

/** Opens the document named in the address, if this site can fill it in. */
export function DocumentRoute() {
  const { id } = useParams();
  const account = useAccount();
  const { t } = useLanguage();
  if (!isFormId(id)) return <NotFoundPage />;

  if (account.status === "loading" && !account.userId) return <Loading label={t("common.loadingAccount")} />;
  // Keep edits through a slow or retried profile fetch, isolated by sign-in.
  const ownerId = "userId" in account ? account.userId : undefined;
  const profile = account.status === "signed-in" ? account.profile : undefined;
  return (
    <DocumentFormPage
      key={`${id}:${ownerId ?? "guest"}`}
      formId={id}
      ownerId={ownerId}
      student={profile && documentStudent(profile)}
    />
  );
}
