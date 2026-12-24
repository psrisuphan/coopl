import { createHashRouter } from "react-router";
import { ProfilePage } from "@/features/account/ui/ProfilePage";
import { DocumentHubPage } from "@/features/documents/ui/DocumentHubPage";
import { DownloadsPage } from "@/features/documents/ui/DownloadsPage";
import { ROUTES } from "@/shared/config/routes";
import { DocumentRoute } from "./DocumentRoute";
import { HomeRoute } from "./HomeRoute";
import { Layout } from "./Layout";
import { NotFoundPage } from "./NotFoundPage";

/** Hash addresses survive a refresh on GitHub Pages, which cannot rewrite URLs. */
export function createRouter() {
  return createHashRouter([
    {
      element: <Layout />,
      children: [
        { path: ROUTES.home, element: <HomeRoute /> },
        { path: ROUTES.documents, element: <DocumentHubPage /> },
        { path: ROUTES.document(":id"), element: <DocumentRoute /> },
        { path: ROUTES.downloads, element: <DownloadsPage /> },
        { path: ROUTES.profile, element: <ProfilePage /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ]);
}
