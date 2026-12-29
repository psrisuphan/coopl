import { expect, it } from "vitest";
import { FORM_IDS } from "@/models/documents/FormId";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import {
  applyContact,
  contactFieldKeys,
  matchingContact,
} from "@/rules/documents/contactFill";
import { clearedValues } from "@/rules/documents/formLayout";
import type { ProfileContact } from "@/shared/models/ProfileContact";

const mentor: ProfileContact = {
  id: "p-mentor",
  sameAsCompanyAddress: false,
  name: "สมชาย ใจดี",
  position: "Mentor",
  department: "Mobile",
  phone: "081-111-1111",
  fax: "02-111-1111",
  email: "somchai@example.invalid",
  address: "99/1 ถนนสุขุมวิท",
  postcode: "10110",
};

it("lets any contact fill every person block regardless of role", () => {
  for (const id of FORM_IDS) {
    const form = bundledFormRepository.getForm(id);
    const blocks = form.sections.filter((section) => section.contact);
    for (const section of blocks) {
      const values = applyContact(section.contact!.fields, mentor, {});
      expect(Object.keys(values).length).toBeGreaterThan(0);
      expect(Object.values(values).every((value) => value.length > 0)).toBe(true);
      expect(matchingContact(section.contact!.fields, [mentor], values)?.id).toBe(mentor.id);
      const firstKey = Object.keys(values)[0]!;
      expect(matchingContact(section.contact!.fields, [mentor], { ...values, [firstKey]: "แก้ไข" }))
        .toBeUndefined();
    }
  }
});

it("fills each person block from the document mapping", () => {
  const pt01 = bundledFormRepository.getForm("pt01");
  const coordinator = pt01.sections.find((section) => section.contact?.fields.name === "co_name")!;
  expect(applyContact(coordinator.contact!.fields, mentor, {})).toEqual({
    co_name: mentor.name,
    co_position: mentor.position,
    co_address: mentor.address,
    co_postcode: mentor.postcode,
    co_phone: mentor.phone,
    co_email: mentor.email,
  });

  const pt04 = bundledFormRepository.getForm("pt04");
  const hr = pt04.sections.find((section) => section.contact?.fields.name === "hr_name")!;
  expect(applyContact(hr.contact!.fields, mentor, {})).toEqual({
    hr_name: mentor.name,
    hr_position: mentor.position,
    hr_department: mentor.department,
    hr_phone: mentor.phone,
    hr_fax: mentor.fax,
    hr_email: mentor.email,
  });

  for (const id of ["pt07", "pt08"] as const) {
    const form = bundledFormRepository.getForm(id);
    expect(applyContact(form.sections.at(-1)!.contact!.fields, mentor, {})).toMatchObject({
      evaluator_name: mentor.name,
      evaluator_position: mentor.position,
      signer_position: mentor.position,
      evaluator_department: mentor.department,
    });
  }

  const pt09 = bundledFormRepository.getForm("pt09");
  expect(applyContact(pt09.sections[2]!.contact!.fields, mentor, {})).toEqual({
    advisor_name: mentor.name,
  });
});

it("puts the contact picker on the final section whenever a form has contacts", () => {
  for (const id of FORM_IDS) {
    const form = bundledFormRepository.getForm(id);
    if (!form.sections.some((section) => section.contact)) continue;
    expect(form.sections.at(-1)?.contact, id).toBeDefined();
  }
});

it("clears every field that a contact picker can fill", () => {
  for (const id of FORM_IDS) {
    const form = bundledFormRepository.getForm(id);
    const cleared = clearedValues(form);
    for (const key of contactFieldKeys(form)) expect(cleared[key]).toBe("");
  }
});
