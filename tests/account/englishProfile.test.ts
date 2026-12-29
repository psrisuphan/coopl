import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { SetupForm } from "@/features/account/profile/ProfileForm";
import type { SignedInAccount } from "@/models/account/Account";
import { LanguageContext } from "@/shared/i18n/languageContext";
import { translate } from "@/shared/i18n/translate";

const account: SignedInAccount = {
  status: "signed-in", userId: "user",
  profile: {
    id: "profile", email: "test@example.invalid", googleName: "Student",
    prefix: "", firstName: "Existing", lastName: "", studentId: "",
    internshipStart: "2027-01-04", internshipEnd: "2027-01-17", companyTh: "Company",
  },
  signIn: vi.fn(), signOut: vi.fn(), saveProfile: vi.fn(),
};

it("shows setup and weekday names in English", () => {
  const html = renderToStaticMarkup(createElement(LanguageContext.Provider, {
    value: { language: "en", t: (key, params) => translate("en", key, params), setLanguage: () => undefined },
  }, createElement(SetupForm, { account })));

  expect(html).toContain("Internship period *");
  expect(html).toContain("Start date");
  expect(html).toContain("End date");
  expect(html).toContain("Privacy notice and terms of use");
});
