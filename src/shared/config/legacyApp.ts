/**
 * The Streamlit app still handles whatever this site does not do yet.
 * Delete this file, and the links that use it, after the cutover.
 */
const LEGACY_APP_URL = "https://coopl-daily.streamlit.app";

export const LEGACY_LINKS = {
  dailyLog: `${LEGACY_APP_URL}/log`,
  /** @param code for example "CPE-PT-03" */
  document: (code: string) => `${LEGACY_APP_URL}/doc-${code.toLowerCase()}`,
};
