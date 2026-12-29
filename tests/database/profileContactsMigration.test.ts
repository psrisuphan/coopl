import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";

const migrations = readdirSync("migrations").sort();
const before = migrations.filter((file) => file < "011_profile_contacts.sql");
const contacts = readFileSync("migrations/011_profile_contacts.sql", "utf8");

it("copies the old supervisor and advisor into contacts once", async () => {
  const database = await PGlite.create();
  try {
    await database.exec(readFileSync("tests/database/supabaseStub.sql", "utf8"));
    for (const file of before) await database.exec(readFileSync(`migrations/${file}`, "utf8"));
    await database.exec(`
      insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000001', 'old@example.invalid');
      insert into app_user (google_sub, email, auth_user_id, supervisor_name, supervisor_position, advisor_name)
      values ('old', 'old@example.invalid', '00000000-0000-0000-0000-000000000001', 'สมชาย', 'หัวหน้า', 'อาจารย์');
    `);
    await database.exec(contacts);
    const read = () => database.query<{ name: string; position: string; sort_order: number }>(
      "select name, position, sort_order from profile_contact order by sort_order",
    ).then(({ rows }) => rows);
    expect(await read()).toEqual([
      { name: "สมชาย", position: "หัวหน้า", sort_order: 0 },
      { name: "อาจารย์", position: "", sort_order: 1 },
    ]);
    await database.exec(contacts);
    expect(await read()).toHaveLength(2);
  } finally {
    await database.close();
  }
});
