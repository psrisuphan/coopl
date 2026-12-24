import type { Draft } from "../models/Draft";
import type { FormId } from "../models/FormId";

/** Keeps unfinished forms, so a refresh does not lose them. */
export interface DraftRepository {
  load(id: FormId): Partial<Draft>;
  save(id: FormId, draft: Draft): void;
}
