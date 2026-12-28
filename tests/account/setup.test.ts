import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { SetupForm } from "@/features/account/profile/ProfileForm";
import type { SignedInAccount } from "@/models/account/Account";

const account: SignedInAccount = {
  status: "signed-in", userId: "user",
  profile: {
    id: "profile", email: "test@example.invalid", googleName: "Student",
    prefix: "", firstName: "Existing", lastName: "", studentId: "",
    internshipStart: "", internshipEnd: "", companyTh: "Company",
  },
  signIn: vi.fn(), signOut: vi.fn(), saveProfile: vi.fn(),
};

it("asks only for dates and agreement during setup", () => {
  const html = renderToStaticMarkup(createElement(SetupForm, { account }));
  expect(html.match(/type="date"/g)).toHaveLength(2);
  expect(html.match(/<input /g)).toHaveLength(3);
  expect(html).toContain('type="checkbox"');
  expect(html).toContain("นโยบายการเก็บข้อมูล");
  expect(html).not.toContain("Existing");
  expect(html).not.toContain("Company");
});
