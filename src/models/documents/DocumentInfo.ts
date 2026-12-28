/** One official document, whether or not this site can fill it in. */
export interface DocumentInfo {
  id: string;
  stage: string;
  code: string;
  title: string;
  /** Names of the blank files, preferred format first. */
  blankFiles: string[];
}
