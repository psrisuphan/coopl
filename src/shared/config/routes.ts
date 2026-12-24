/** Every address inside this site. Link with these instead of typing paths. */
export const ROUTES = {
  home: "/",
  documents: "/documents",
  document: (id: string) => `/documents/${id}`,
  downloads: "/downloads",
  dailyLog: "/daily-log",
  logExport: "/daily-log/export",
  logReport: "/daily-log/report",
  profile: "/profile",
};
