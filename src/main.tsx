import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { createRouter } from "@/app/router";
import { takeSignInFailure } from "@/features/account/handlers/signInResult";
import { AccountProvider } from "@/features/account/views/provider/AccountProvider";
import "@/shared/styles/tokens.css";
import "@/shared/styles/base.css";

const signInFailed = takeSignInFailure(); // must run before the router starts
const router = createRouter();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AccountProvider signInFailed={signInFailed}>
      <RouterProvider router={router} />
    </AccountProvider>
  </StrictMode>,
);
