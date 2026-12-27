const SITE_NAME = "Coopl";

/** The browser tab title. React moves it into the document head. */
export function PageTitle({ children }: { children: string }) {
  return <title>{`${children} · ${SITE_NAME}`}</title>;
}
