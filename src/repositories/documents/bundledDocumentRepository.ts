import documents from "@/data/documents/documents.json";
import type { DocumentRepository } from "@/interfaces/documents/DocumentRepository";

const BLANK_FOLDER = "../../data/documents/blank/";

/** Address of every blank file, by path. Vite fills this in when building. */
const blankFileUrls = import.meta.glob<string>("../../data/documents/blank/*", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Documents that are published together with the site. */
export const bundledDocumentRepository: DocumentRepository = {
  list: () => documents,

  blankFileUrl(fileName) {
    const url = blankFileUrls[BLANK_FOLDER + fileName];
    if (!url) throw new Error(`Blank file ${fileName} is missing`);
    return url;
  },
};
