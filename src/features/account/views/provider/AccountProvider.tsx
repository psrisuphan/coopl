import type { ReactNode } from "react";
import { AccountContext } from "@/controllers/account/accountContext";
import { useAccountController } from "@/controllers/account/useAccountController";

interface AccountProviderProps {
  signInFailed: boolean;
  children: ReactNode;
}

/** Makes the signed-in account available to every page. */
export function AccountProvider({ signInFailed, children }: AccountProviderProps) {
  return (
    <AccountContext value={useAccountController(signInFailed)}>{children}</AccountContext>
  );
}
