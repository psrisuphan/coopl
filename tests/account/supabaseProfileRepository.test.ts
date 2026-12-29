import { expect, it, vi } from "vitest";
import type { ProfileContact } from "@/shared/models/ProfileContact";

const request = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("@/shared/lib/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient("https://example.invalid", "publishable-test", {
    global: { fetch: request }, auth: { persistSession: false, autoRefreshToken: false },
  });
  return { requireSupabase: () => client };
});

import { supabaseProfileRepository } from "@/repositories/account/supabaseProfileRepository";

const row = {
  id: "profile-1", name: "Student", email: "student@example.invalid",
  prefix_th: null, first_name_th: "สมชาย", last_name_th: null, student_id: null,
  internship_start: "2027-01-04", internship_end: "2027-04-01",
  company_th: null, company_en: null, company_address: null, company_address_no: null,
  company_road: null, company_soi: null, company_subdistrict: null, company_district: null,
  company_province: null, company_postcode: null, department: null, job_position: null,
  academic_year: null, semester: null, working_hours: null, working_days: null,
};

const contact: ProfileContact = {
  id: "contact-1", sameAsCompanyAddress: false, name: "สมชาย", position: "Manager",
  department: "IT", phone: "081-111-1111", fax: "", email: "boss@example.invalid",
  address: "", postcode: "10110",
};
const contactRow = {
  id: contact.id, name: contact.name, position: contact.position,
  department: contact.department, phone: contact.phone, fax: contact.fax,
  email: contact.email, address: contact.address, postcode: contact.postcode,
  same_as_company: false, sort_order: 0,
};

it("loads the profile together with its contacts in order", async () => {
  request.mockReset();
  request.mockResolvedValueOnce(Response.json(row))
    .mockResolvedValueOnce(Response.json([contactRow]));
  const profile = await supabaseProfileRepository.load("user-1");
  expect(profile.contacts).toEqual([contact]);
  expect(profile.firstName).toBe("สมชาย");
  const contactCall = request.mock.calls[1]!;
  const url = new URL(String(contactCall[0]));
  expect(url.pathname).toBe("/rest/v1/profile_contact");
  expect(url.searchParams.get("auth_user_id")).toBe("eq.user-1");
  expect(url.searchParams.get("order")).toContain("sort_order.asc");
});

it("updates profile columns, syncs the contact list and returns the fresh profile", async () => {
  request.mockReset();
  request.mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 201 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json(row))
    .mockResolvedValueOnce(Response.json([contactRow]));

  const saved = await supabaseProfileRepository.save("user-1", { firstName: "ใหม่", contacts: [contact] });
  expect(saved.contacts).toEqual([contact]);
  const [updateUrl, update] = request.mock.calls[0]!;
  expect(new URL(String(updateUrl)).pathname).toBe("/rest/v1/app_user");
  expect(update?.method).toBe("PATCH");
  expect(JSON.parse(String(update?.body))).toEqual({ first_name_th: "ใหม่" });

  const [contactUrl, contactWrite] = request.mock.calls[1]!;
  expect(new URL(String(contactUrl)).pathname).toBe("/rest/v1/profile_contact");
  expect(contactWrite?.method).toBe("POST");
  expect(JSON.parse(String(contactWrite?.body))).toEqual([{
    id: "contact-1", auth_user_id: "user-1", name: "สมชาย",
    position: "Manager", department: "IT", phone: "081-111-1111", fax: "",
    email: "boss@example.invalid", address: "", postcode: "10110",
    same_as_company: false, sort_order: 0,
  }]);

  const [deleteUrl, remove] = request.mock.calls[2]!;
  expect(new URL(String(deleteUrl)).pathname).toBe("/rest/v1/profile_contact");
  expect(remove?.method).toBe("DELETE");
  expect(new URL(String(deleteUrl)).searchParams.get("id")).toBe("not.in.(contact-1)");
});

it("allows saving only contacts and deleting every contact when the list is empty", async () => {
  request.mockReset();
  request.mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json(row))
    .mockResolvedValueOnce(Response.json([]));
  await supabaseProfileRepository.save("user-1", { contacts: [] });
  expect(request.mock.calls[0]![1]?.method).toBe("DELETE");
  const [url, options] = request.mock.calls[0]!;
  expect(new URL(String(url)).pathname).toBe("/rest/v1/profile_contact");
  expect(new URL(String(url)).searchParams.get("auth_user_id")).toBe("eq.user-1");
  expect(options?.method).toBe("DELETE");
});
