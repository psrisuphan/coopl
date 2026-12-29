import type { Submission } from "@/models/documents/Submission";

export interface SubmissionRepository {
  list(ownerId: string): Promise<Record<string, Submission>>;
  importMissing(ownerId: string, rows: Record<string, Submission>): Promise<void>;
  update(ownerId: string, id: string, patch: Partial<Submission>): Promise<Submission>;
}
