import { createHashRouter } from "react-router";
import { DocumentHubPage } from "@/features/documents/ui/DocumentHubPage";
import { DownloadsPage } from "@/features/documents/ui/DownloadsPage";
import { HomePage } from "@/features/portal/ui/HomePage";
import { ROUTES } from "@/shared/config/routes";
import { DocumentRoute } from "./DocumentRoute";
import { Layout } from "./Layout";
import { NotFoundPage } from "./NotFoundPage";

/** Hash addresses survive a refresh on GitHub Pages, which cannot rewrite URLs. */
export const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      { path: ROUTES.documents, element: <DocumentHubPage /> },
      { path: ROUTES.document(":id"), element: <DocumentRoute /> },
      { path: ROUTES.downloads, element: <DownloadsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
