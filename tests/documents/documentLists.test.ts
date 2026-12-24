import { expect, it } from "vitest";
import {
  listBlankDocuments,
  listFillableDocuments,
} from "@/features/documents/controllers/documentLists";

function linkOf(id: string) {
  return listFillableDocuments().find((document) => document.id === id)?.to;
}

it("opens a supported form here and the others in the original app", () => {
  expect(linkOf("pt01")).toBe("/documents/pt01");
  expect(linkOf("pt02")).toBe("https://coopl-daily.streamlit.app/log");
  expect(linkOf("pt03")).toBe("https://coopl-daily.streamlit.app/doc-cpe-pt-03");
});

it("offers every document as a PDF and a Word file with a readable name", () => {
  const documents = listBlankDocuments();

  expect(documents).toHaveLength(9);
  for (const { files } of documents) {
    expect(files.map((file) => file.format)).toEqual(["PDF", "Word"]);
  }
  expect(documents[0]?.files[0]?.name).toBe("CPE-PT-01_ข้อมูลสถานประกอบการ.pdf");
});
