/** Loads the files that a finished PDF is made from. */
export interface FileRepository {
  loadFormFont(): Promise<ArrayBuffer>;
  load(url: string): Promise<ArrayBuffer>;
}
