import type { Draft } from "@/models/documents/Draft";
import type { PdfFormId } from "@/models/documents/FormId";

export interface DraftRepository {
  load(id: PdfFormId, ownerId?: string): Partial<Draft> & { persistent?: boolean };
  save(id: PdfFormId, draft: Draft, ownerId?: string, persistent?: boolean, move?: boolean): boolean;
  remove(id: PdfFormId, ownerId?: string): boolean;
}
