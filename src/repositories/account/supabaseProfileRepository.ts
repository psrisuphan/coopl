import type { ProfileRepository } from "@/interfaces/account/ProfileRepository";
import type { Profile, ProfileDetails } from "@/models/account/Profile";
import { tidyContacts } from "@/shared/lib/contacts";
import { requireSupabase } from "@/shared/lib/supabase";
import type { ContactField, ProfileContact } from "@/shared/models/ProfileContact";

const TABLE = "app_user";
const CONTACT_TABLE = "profile_contact";
const OWNER_COLUMN = "auth_user_id";

/** Which column holds each text part of a profile. */
const DETAIL_COLUMNS: Record<Exclude<keyof ProfileDetails, "contacts">, string> = {
  internshipStart: "internship_start",
  internshipEnd: "internship_end",
  prefix: "prefix_th",
  firstName: "first_name_th",
  lastName: "last_name_th",
  studentId: "student_id",
  companyTh: "company_th",
  companyEn: "company_en",
  companyAddress: "company_address",
  companyAddressNo: "company_address_no",
  companyRoad: "company_road",
  companySoi: "company_soi",
  companySubdistrict: "company_subdistrict",
  companyDistrict: "company_district",
  companyProvince: "company_province",
  companyPostcode: "company_postcode",
  department: "department",
  jobPosition: "job_position",
  academicYear: "academic_year",
  semester: "semester",
  workingHours: "working_hours",
  workingDays: "working_days",
};
const COLUMNS: Record<Exclude<keyof Profile, "contacts">, string> = {
  ...DETAIL_COLUMNS,
  id: "id",
  googleName: "name",
  email: "email",
};
const SELECTED_COLUMNS = Object.values(COLUMNS).join();
const CONTACT_COLUMNS = [
  "id", "name", "position", "department",
  "phone", "fax", "email", "address", "postcode", "same_as_company",
].join();

type Row = Record<string, string | null>;
type ContactRow = { id: string; same_as_company: boolean } & Record<ContactField, string>;

function toProfile(row: Row, contacts: ProfileContact[]): Profile {
  const entries = Object.entries(COLUMNS).map(([key, column]) => [key, row[column] ?? ""]);
  const profile = Object.fromEntries(entries) as Profile;
  // Undefined uses the default workweek. An empty selection in the editor is invalid.
  if (row.working_days == null) delete profile.workingDays;
  profile.contacts = contacts;
  return profile;
}

/** The database stores an empty value as null. */
function toRow(details: Partial<ProfileDetails>): Row {
  const keys = Object.keys(DETAIL_COLUMNS) as (keyof typeof DETAIL_COLUMNS)[];
  return Object.fromEntries(
    keys.filter((key) => details[key] !== undefined)
      .map((key) => [DETAIL_COLUMNS[key], details[key] || null]),
  );
}

function toContact(row: ContactRow): ProfileContact {
  return {
    id: row.id,
    sameAsCompanyAddress: Boolean(row.same_as_company),
    name: row.name ?? "",
    position: row.position ?? "",
    department: row.department ?? "",
    phone: row.phone ?? "",
    fax: row.fax ?? "",
    email: row.email ?? "",
    address: row.address ?? "",
    postcode: row.postcode ?? "",
  };
}

async function loadContacts(userId: string): Promise<ProfileContact[]> {
  const { data, error } = await requireSupabase()
    .from(CONTACT_TABLE)
    .select(CONTACT_COLUMNS)
    .eq(OWNER_COLUMN, userId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .overrideTypes<ContactRow[], { merge: false }>();
  if (error) throw error;
  return data.map(toContact);
}

async function loadProfile(userId: string): Promise<Profile> {
  const { data, error } = await requireSupabase()
    .from(TABLE)
    .select(SELECTED_COLUMNS)
    .eq(OWNER_COLUMN, userId)
    .single<Row>();
  if (error) throw error;
  return toProfile(data, await loadContacts(userId));
}

async function syncContacts(userId: string, contacts: ProfileContact[]): Promise<void> {
  const rows = contacts.map((contact, index) => ({
    id: contact.id,
    auth_user_id: userId,
    name: contact.name,
    position: contact.position,
    department: contact.department,
    phone: contact.phone,
    fax: contact.fax,
    email: contact.email,
    address: contact.address,
    postcode: contact.postcode,
    same_as_company: contact.sameAsCompanyAddress,
    sort_order: index,
  }));
  const supabase = requireSupabase();
  if (rows.length) {
    const { error } = await supabase.from(CONTACT_TABLE).upsert(rows, { onConflict: "id" });
    if (error) throw error;
    const ids = rows.map(({ id }) => id);
    const { error: deleteError } = await supabase
      .from(CONTACT_TABLE)
      .delete()
      .eq(OWNER_COLUMN, userId)
      .not("id", "in", `(${ids.join(",")})`);
    if (deleteError) throw deleteError;
    return;
  }
  const { error } = await supabase.from(CONTACT_TABLE).delete().eq(OWNER_COLUMN, userId);
  if (error) throw error;
}

export const supabaseProfileRepository: ProfileRepository = {
  async ensure() {
    const { error } = await requireSupabase().rpc("ensure_app_user");
    if (error) throw error;
  },

  load: loadProfile,

  async save(userId, details) {
    const row = toRow(details);
    if (Object.keys(row).length) {
      const { error } = await requireSupabase()
        .from(TABLE)
        .update(row)
        .eq(OWNER_COLUMN, userId);
      if (error) throw error;
    }
    if (details.contacts !== undefined) {
      await syncContacts(userId, tidyContacts(details.contacts));
    }
    return loadProfile(userId);
  },
};
