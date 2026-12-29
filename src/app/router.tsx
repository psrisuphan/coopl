import { createHashRouter, Navigate } from "react-router";
import { LoginPage } from "@/features/account/login/LoginPage";
import { SetupPage } from "@/features/account/setup/SetupPage";
import { CalendarPage } from "@/features/dailyLog/calendar/CalendarPage";
import { CalendarPageSkeleton } from "@/features/dailyLog/calendar/CalendarPageSkeleton";
import { ExportPage } from "@/features/dailyLog/export/ExportPage";
import { ExportPageSkeleton } from "@/features/dailyLog/export/ExportPageSkeleton";
import { DownloadsPage } from "@/features/documents/downloads/DownloadsPage";
import { DocumentFormSkeleton } from "@/features/documents/form/DocumentFormSkeleton";
import { DocumentHubRoute } from "./routes/DocumentHubRoute";
import { ROUTES } from "@/shared/config/routes";
import { AppLayout } from "./layout/AppLayout";
import { DailyLogRoute } from "./routes/DailyLogRoute";
import { DocumentRoute } from "./routes/DocumentRoute";
import { HomeRoute } from "./routes/HomeRoute";
import { LogFormRoute } from "./routes/LogFormRoute";
import { NotFoundPage } from "./routes/NotFoundPage";

/** Hash addresses survive a refresh on GitHub Pages, which cannot rewrite URLs. */
export function createRouter() {
  return createHashRouter([
    { path: ROUTES.login, element: <LoginPage /> },
    { path: ROUTES.setup, element: <SetupPage /> },
    {
      element: <AppLayout />,
      children: [
        { path: ROUTES.home, element: <HomeRoute /> },
        { path: ROUTES.documents, element: <DocumentHubRoute /> },
        { path: ROUTES.document(":id"), element: <DocumentRoute /> },
        { path: ROUTES.downloads, element: <DownloadsPage /> },
        { path: ROUTES.dailyLog, element: <DailyLogRoute page={CalendarPage} loading={<CalendarPageSkeleton />} /> },
        { path: ROUTES.logExport, element: <DailyLogRoute page={ExportPage} loading={<ExportPageSkeleton />} /> },
        { path: ROUTES.document("pt02"), element: <Navigate to={ROUTES.logForm} replace /> },
        { path: ROUTES.logForm, element: <DailyLogRoute page={LogFormRoute} loading={<DocumentFormSkeleton />} /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ]);
}
