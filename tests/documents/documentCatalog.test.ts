import { expect, it } from "vitest";
import { documentCatalogService } from "@/features/documents/container";

const documents = documentCatalogService.listDocuments();

it("offers every document as a PDF and a Word file with a readable name", () => {
  expect(documents).toHaveLength(9);
  for (const document of documents) {
    const files = documentCatalogService.getBlankFiles(document);
    expect(files.map((file) => file.format)).toEqual(["PDF", "Word"]);
  }
  expect(documentCatalogService.getBlankFiles(documents[0]!)[0]?.name).toBe(
    "CPE-PT-01_ข้อมูลสถานประกอบการ.pdf",
  );
});
