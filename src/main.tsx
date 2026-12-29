import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { createRouter } from "@/app/router";
import { takeSignInFailure } from "@/handlers/account/signInResult";
import { AccountProvider } from "@/features/account/provider/AccountProvider";
import { LanguageProvider } from "@/shared/i18n/LanguageProvider";
import "@/shared/styles/tokens.css";
import "@/shared/styles/base.css";

const signInFailed = takeSignInFailure(); // must run before the router starts
const router = createRouter();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <AccountProvider signInFailed={signInFailed}>
        <RouterProvider router={router} />
      </AccountProvider>
    </LanguageProvider>
  </StrictMode>,
);
