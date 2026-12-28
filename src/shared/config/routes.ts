const DAILY_LOG = "/daily-log";

/** Every address inside this site. Link with these instead of typing paths. */
export const ROUTES = {
  home: "/",
  login: "/login",
  setup: "/setup",
  documents: "/documents",
  document: (id: string) => `/documents/${id}`,
  downloads: "/downloads",
  dailyLog: DAILY_LOG,
  logDay: (day: string) => `${DAILY_LOG}?day=${encodeURIComponent(day)}`,
  logExport: "/daily-log/export",
  logForm: "/daily-log/export/pt02",
  logReport: "/daily-log/export/report",
};
