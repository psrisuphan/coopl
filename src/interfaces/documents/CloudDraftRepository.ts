import type { Draft } from "@/models/documents/Draft";
import type { PdfFormId } from "@/models/documents/FormId";

export interface CloudDraft {
  revision: number;
  draft: Draft | null;
}

export interface CloudDraftRepository {
  read(user: string, id: PdfFormId): Promise<CloudDraft>;
  /** Revision zero means insert only. False means another device won the race. */
  write(user: string, id: PdfFormId, expected: number, draft: Draft | null): Promise<boolean>;
}
