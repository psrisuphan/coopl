/** Every address inside this site. Link with these instead of typing paths. */
export const ROUTES = {
  home: "/",
  login: "/login",
  setup: "/setup",
  documents: "/documents",
  document: (id: string) => `/documents/${id}`,
  downloads: "/downloads",
  dailyLog: "/daily-log",
  logExport: "/daily-log/export",
  logForm: "/daily-log/export/pt02",
  logReport: "/daily-log/export/report",
};
