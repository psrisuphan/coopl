import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { createRouter } from "@/app/router";
import { takeSignInFailure } from "@/handlers/account/signInResult";
import { AccountProvider } from "@/features/account/provider/AccountProvider";
import { ConfirmProvider } from "@/shared/components/ConfirmDialog/ConfirmProvider";
import { LanguageProvider } from "@/shared/i18n/LanguageProvider";
import { ThemeProvider } from "@/shared/theme/ThemeProvider";
import "@/shared/styles/tokens.css";
import "@/shared/styles/base.css";

const signInFailed = takeSignInFailure(); // must run before the router starts
const router = createRouter();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <ThemeProvider>
        <ConfirmProvider>
          <AccountProvider signInFailed={signInFailed}>
            <RouterProvider router={router} />
          </AccountProvider>
        </ConfirmProvider>
      </ThemeProvider>
    </LanguageProvider>
  </StrictMode>,
);
