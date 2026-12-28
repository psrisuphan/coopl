import type { ProfileRepository } from "@/interfaces/account/ProfileRepository";
import type { Profile, ProfileDetails } from "@/models/account/Profile";
import { requireSupabase } from "@/shared/lib/supabase";

const TABLE = "app_user";
const OWNER_COLUMN = "auth_user_id";

/** Which column holds each part of a profile. */
const DETAIL_COLUMNS: Record<keyof ProfileDetails, string> = {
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
  supervisorName: "supervisor_name",
  supervisorPosition: "supervisor_position",
  academicYear: "academic_year",
  semester: "semester",
  advisorName: "advisor_name",
  workingHours: "working_hours",
  workingDays: "working_days",
};
const COLUMNS: Record<keyof Profile, string> = {
  ...DETAIL_COLUMNS,
  id: "id",
  googleName: "name",
  email: "email",
};
const SELECTED_COLUMNS = Object.values(COLUMNS).join();

type Row = Record<string, string | null>;

function toProfile(row: Row): Profile {
  const entries = Object.entries(COLUMNS).map(([key, column]) => [key, row[column] ?? ""]);
  const profile = Object.fromEntries(entries) as Profile;
  // Undefined uses the default workweek. An empty selection in the editor is invalid.
  if (row.working_days == null) delete profile.workingDays;
  return profile;
}

/** The database stores an empty value as null. */
function toRow(details: Partial<ProfileDetails>): Row {
  const keys = Object.keys(DETAIL_COLUMNS) as (keyof ProfileDetails)[];
  return Object.fromEntries(
    keys.filter((key) => details[key] !== undefined)
      .map((key) => [DETAIL_COLUMNS[key], details[key] || null]),
  );
}

export const supabaseProfileRepository: ProfileRepository = {
  async ensure() {
    const { error } = await requireSupabase().rpc("ensure_app_user");
    if (error) throw error;
  },

  async load(userId) {
    const { data, error } = await requireSupabase()
      .from(TABLE)
      .select(SELECTED_COLUMNS)
      .eq(OWNER_COLUMN, userId)
      .single<Row>();
    if (error) throw error;
    return toProfile(data);
  },

  async save(userId, details) {
    const { data, error } = await requireSupabase()
      .from(TABLE)
      .update(toRow(details))
      .eq(OWNER_COLUMN, userId)
      .select(SELECTED_COLUMNS)
      .single<Row>();
    if (error) throw error;
    return toProfile(data);
  },
};
