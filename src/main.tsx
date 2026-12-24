import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { AccountProvider } from "@/features/account/controllers/AccountProvider";
import { takeSignInFailure } from "@/features/account/repositories/authRepository";
import { createRouter } from "@/app/router";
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
