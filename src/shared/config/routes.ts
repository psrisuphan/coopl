/** Every address inside this site. Link with these instead of typing paths. */
export const ROUTES = {
  home: "/",
  documents: "/documents",
  document: (id: string) => `/documents/${id}`,
  downloads: "/downloads",
  profile: "/profile",
};
