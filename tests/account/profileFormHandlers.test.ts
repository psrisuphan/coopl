import { expect, it, vi } from "vitest";
import { createProfileFormHandlers } from "@/handlers/account/profileFormHandlers";

it("ignores edits and duplicate submissions until the profile save settles", async () => {
  let finish!: () => void;
  const request = new Promise<void>((resolve) => { finish = resolve; });
  const dependencies = {
    details: {
      internshipStart: "2026-11-02", internshipEnd: "2027-03-05",
      prefix: "", firstName: "", lastName: "", studentId: "", companyTh: "บริษัท",
    },
    isSaving: false,
    updateDetails: vi.fn(),
    setStatus: vi.fn(),
    saveProfile: vi.fn(() => request),
    onSaved: vi.fn(),
  };
  const saving = createProfileFormHandlers(dependencies).save();
  expect(dependencies.setStatus).toHaveBeenCalledWith("saving");
  const pending = createProfileFormHandlers({ ...dependencies, isSaving: true });
  pending.change("companyTh", "another company");
  await pending.save();
  expect(dependencies.updateDetails).not.toHaveBeenCalled();
  expect(dependencies.saveProfile).toHaveBeenCalledTimes(1);
  expect(dependencies.setStatus).toHaveBeenCalledTimes(1);
  expect(dependencies.onSaved).not.toHaveBeenCalled();

  finish();
  await saving;
  expect(dependencies.setStatus).toHaveBeenLastCalledWith("idle");
  expect(dependencies.onSaved).toHaveBeenCalledTimes(1);
});
