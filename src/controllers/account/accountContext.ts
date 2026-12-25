import { createContext, useContext } from "react";
import type { Account } from "@/models/account/Account";

export const AccountContext = createContext<Account | null>(null);

/** The account, from any view below AccountProvider. */
export function useAccount(): Account {
  const account = useContext(AccountContext);
  if (!account) throw new Error("useAccount needs an AccountProvider above it");
  return account;
}
