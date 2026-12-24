import { supabaseAuthRepository } from "./repositories/supabaseAuthRepository";
import { supabaseProfileRepository } from "./repositories/supabaseProfileRepository";
import { createAccountService } from "./services/accountService";

/** The one place that decides which repository each service uses. */
export const accountService = createAccountService(
  supabaseAuthRepository,
  supabaseProfileRepository,
);
