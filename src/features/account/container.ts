import { supabaseAuthRepository } from "@/repositories/account/supabaseAuthRepository";
import { supabaseProfileRepository } from "@/repositories/account/supabaseProfileRepository";
import { createAccountService } from "./services/accountService";

/** The one place that decides which repository each service uses. */
export const accountService = createAccountService(
  supabaseAuthRepository,
  supabaseProfileRepository,
);
