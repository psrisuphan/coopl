import type { Draft } from "@/models/documents/Draft";
import type { PdfFormId } from "@/models/documents/FormId";

export interface DraftRepository {
  key(id: PdfFormId, ownerId?: string): string;
  readDevice(id: PdfFormId, ownerId?: string): Draft | null | undefined;
  load(id: PdfFormId, ownerId?: string): Partial<Draft> & { persistent?: boolean };
  save(id: PdfFormId, draft: Draft, ownerId?: string, persistent?: boolean, move?: boolean): boolean | "removed";
  remove(id: PdfFormId, ownerId?: string, persistent?: boolean): boolean;
}
