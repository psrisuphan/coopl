/** Loads the files that a finished PDF is made from. */
export interface FileRepository {
  loadLogTemplate(): Promise<ArrayBuffer>;
  loadFormFont(): Promise<ArrayBuffer>;
  load(url: string): Promise<ArrayBuffer>;
}
