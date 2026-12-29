/** One official document, whether or not this site can fill it in. */
export interface DocumentInfo {
  id: string;
  stage: string;
  code: string;
  title: string;
  /** Title in English for the interface. The document itself stays in Thai. */
  titleEn?: string;
  stageEn?: string;
  /** Names of the blank files, preferred format first. */
  blankFiles: string[];
}
