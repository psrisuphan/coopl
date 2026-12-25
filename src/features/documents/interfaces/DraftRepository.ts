import type { Draft } from "@/models/documents/Draft";
import type { FormId } from "@/models/documents/FormId";

/** Keeps unfinished forms, so a refresh does not lose them. */
export interface DraftRepository {
  load(id: FormId): Partial<Draft>;
  save(id: FormId, draft: Draft): void;
}
