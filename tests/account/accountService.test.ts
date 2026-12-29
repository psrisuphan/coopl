import { expect, it, vi } from "vitest";
import type { AuthRepository } from "@/interfaces/account/AuthRepository";
import type { ProfileRepository } from "@/interfaces/account/ProfileRepository";
import type { Profile } from "@/models/account/Profile";
import { createAccountService } from "@/services/account/accountService";
import { blankContact } from "@/shared/lib/contacts";

const profile: Profile = {
  id: "1",
  googleName: "Somchai",
  email: "somchai@example.com",
  internshipStart: "2026-11-02",
  internshipEnd: "2027-03-05",
  prefix: "",
  firstName: "สมชาย",
  lastName: "",
  studentId: "",
};

const auth: AuthRepository = {
  isAvailable: () => true,
  watchUserId: () => () => {},
  signInWithGoogle: async () => {},
  signOut: async () => {},
};

function fakeProfiles() {
  return {
    ensure: vi.fn(async () => {}),
    load: vi.fn(async () => profile),
    save: vi.fn(async (_userId, details) => ({ ...profile, ...details })),
  } satisfies ProfileRepository;
}

it("prepares the user's row before loading the profile", async () => {
  const profiles = fakeProfiles();

  await expect(createAccountService(auth, profiles).openAccount("user")).resolves.toEqual(profile);

  const [ensured] = profiles.ensure.mock.invocationCallOrder;
  const [loaded] = profiles.load.mock.invocationCallOrder;
  expect(ensured).toBeLessThan(loaded!);
});

it("saves tidied details, and nothing that is not editable", async () => {
  const profiles = fakeProfiles();

  await createAccountService(auth, profiles).updateProfile("user", {
    ...profile,
    firstName: " สมหญิง ",
  });

  const [, saved] = profiles.save.mock.calls[0]!;
  expect(saved.firstName).toBe("สมหญิง");
  expect(saved).not.toHaveProperty("email");
});

it("never saves a profile with a problem", async () => {
  const profiles = fakeProfiles();
  const details = { ...profile, internshipEnd: "2026-01-01" };

  await expect(createAccountService(auth, profiles).updateProfile("user", details)).rejects.toThrow();
  expect(profiles.save).not.toHaveBeenCalled();
});

it("patches only changed fields and preserves explicit clears", async () => {
  const profiles = fakeProfiles();
  const service = createAccountService(auth, profiles);
  const before = {
    ...profile,
    companyTh: "บริษัท",
    contacts: [{ ...blankContact("contact-1"), name: "สมชาย", position: "หัวหน้า" }],
  };
  await service.updateProfile("user", { ...before, companyTh: " ", semester: " 2 " }, before);
  expect(profiles.save).toHaveBeenCalledWith("user", { companyTh: "", semester: "2" });
  await service.updateProfile("user", { ...before, firstName: "ใหม่" }, before);
  expect(profiles.save).toHaveBeenLastCalledWith("user", { firstName: "ใหม่" });
});

it("starts a new account with dates alone without writing a schedule", async () => {
  const profiles = fakeProfiles();
  const before = { ...profile, firstName: "", internshipStart: "", internshipEnd: "" };
  const dates = { internshipStart: "2027-01-04", internshipEnd: "2027-01-17" };
  await createAccountService(auth, profiles).updateProfile("user", { ...before, ...dates }, before);
  expect(profiles.save).toHaveBeenCalledWith("user", dates);
});
