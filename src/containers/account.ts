import { supabaseAuthRepository } from "@/repositories/account/supabaseAuthRepository";
import { supabaseProfileRepository } from "@/repositories/account/supabaseProfileRepository";
import { createAccountService } from "@/services/account/accountService";

/** The one place that decides which repository each service uses. */
export const accountService = createAccountService(
  supabaseAuthRepository,
  supabaseProfileRepository,
);

export { locallyDismissedPrompt } from "@/repositories/account/locallyDismissedPrompt";
