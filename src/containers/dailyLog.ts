import { supabaseEntryRepository } from "@/repositories/dailyLog/supabaseEntryRepository";
import { createEntryService } from "@/services/dailyLog/entryService";

/** The one place that decides which repository each service uses. */
export const entryService = createEntryService(supabaseEntryRepository);
