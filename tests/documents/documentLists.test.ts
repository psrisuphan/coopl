import { expect, it } from "vitest";
import {
  listBlankDocuments,
  listFillableDocuments,
} from "@/features/documents/controllers/documentLists";
import { FORM_IDS } from "@/features/documents/domain/types";

function linkOf(id: string) {
  return listFillableDocuments().find((document) => document.id === id)?.to;
}

it("opens every form here, and the daily log in the original app", () => {
  for (const id of FORM_IDS) expect(linkOf(id)).toBe(`/documents/${id}`);
  expect(linkOf("pt02")).toBe("https://coopl-daily.streamlit.app/log");
});

it("offers every document as a PDF and a Word file with a readable name", () => {
  const documents = listBlankDocuments();

  expect(documents).toHaveLength(9);
  for (const { files } of documents) {
    expect(files.map((file) => file.format)).toEqual(["PDF", "Word"]);
  }
  expect(documents[0]?.files[0]?.name).toBe("CPE-PT-01_ข้อมูลสถานประกอบการ.pdf");
});
