import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { ProfileDialog } from "@/features/account/profile/ProfileDialog";
import { SetupForm } from "@/features/account/profile/ProfileForm";
import type { SignedInAccount } from "@/models/account/Account";
import type { Language } from "@/shared/i18n/Language";
import { LanguageContext } from "@/shared/i18n/languageContext";
import { translate } from "@/shared/i18n/translate";

const account: SignedInAccount = {
  status: "signed-in", userId: "user",
  profile: {
    id: "profile", email: "test@example.invalid", googleName: "Student",
    prefix: "", firstName: "Existing", lastName: "", studentId: "",
    internshipStart: "2027-01-04", internshipEnd: "2027-01-17", companyTh: "Company",
  },
  signIn: vi.fn(), signingIn: false, signOut: vi.fn(), saveProfile: vi.fn(),
};

function inLanguage<T>(language: Language, element: React.ReactElement<T>) {
  return createElement(LanguageContext.Provider, {
    value: { language, t: (key, params) => translate(language, key, params), setLanguage: () => undefined },
  }, element);
}

it("shows setup and weekday names in English", () => {
  const html = renderToStaticMarkup(inLanguage("en", createElement(SetupForm, { account })));

  expect(html).toContain("Internship period *");
  expect(html).toContain("Start date");
  expect(html).toContain("End date");
  expect(html).toContain("Privacy notice and terms of use");
});

it("shows the profile section menu in English", () => {
  const html = renderToStaticMarkup(inLanguage("en", createElement(ProfileDialog, {
    account, onClose: vi.fn(),
  })));
  for (const tab of ["Internship", "Personal", "Company", "Contacts", "Education"]) {
    expect(html).toContain(`>${tab}<`);
  }
  expect(html).toContain('aria-label="Profile sections"');
  expect(html).toContain("Internship period *");
  expect(html).not.toContain("Company address");
});

it("shows structured company address fields in English without the duplicate free-text field", () => {
  const returning = {
    ...account,
    profile: {
      ...account.profile,
      internshipStart: "2027-01-04", internshipEnd: "2027-01-17",
      companyAddress: "legacy free text",
    },
  };
  const html = renderToStaticMarkup(inLanguage("en", createElement(ProfileDialog, {
    account: returning, focusCompany: true, onClose: vi.fn(),
  })));
  expect(html.match(/Company address/g)).toHaveLength(1);
  expect(html).toContain("House number");
  expect(html).toContain("Road");
  expect(html).toContain("Soi");
  expect(html).toContain("Subdistrict");
  expect(html).toContain("District");
  expect(html).toContain("Province");
  expect(html).toContain("Postcode");
  expect(html).not.toContain("legacy free text");
  expect(html).not.toContain("<details");
});
