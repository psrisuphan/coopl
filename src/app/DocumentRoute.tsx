import { useParams } from "react-router";
import { isFormId } from "@/features/documents/domain/types";
import { DocumentPage } from "@/features/documents/ui/DocumentPage";
import { NotFoundPage } from "./NotFoundPage";

/** Opens the document named in the address, if this site can fill it in. */
export function DocumentRoute() {
  const { id } = useParams();
  // The key gives each document its own state when moving between them.
  return isFormId(id) ? <DocumentPage key={id} formId={id} /> : <NotFoundPage />;
}
