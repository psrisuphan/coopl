import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDatabase, Visitor } from "./testDatabase";

/**
 * The browser talks to the database directly, so these rules are the only thing
 * that keeps one user's data away from another.
 */
let database: PGlite;

beforeAll(async () => {
  database = await createDatabase();
}, 30_000);

afterAll(() => database.close());

/** Run a test in a transaction that is undone afterwards. */
function asVisitor(test: (visitor: Visitor) => Promise<void>) {
  return () =>
    database.transaction(async (transaction) => {
      await test(new Visitor(transaction));
      await transaction.rollback();
    });
}

describe("opening the site after signing in", () => {
  it(
    "creates one user, however often it happens",
    asVisitor(async (visitor) => {
      await visitor.signUp("new");
      await visitor.query("select public.ensure_app_user()");

      expect(await visitor.query("select name from app_user")).toEqual([{ name: "Test User" }]);
    }),
  );

  it(
    "gives users from the original app their old records",
    asVisitor(async (visitor) => {
      const [oldUser] = await visitor.query<{ id: string }>(
        `insert into app_user (google_sub, email, name)
         values ('old', 'old@example.invalid', 'Old Name') returning id`,
      );
      await visitor.addEntry(oldUser!.id);

      const { userId } = await visitor.signUp("old");

      expect(userId).toBe(oldUser!.id);
      expect(await visitor.visibleNotes()).toEqual(["secret"]);
    }),
  );

  it(
    "never hands a linked account to another sign-in",
    asVisitor(async (visitor) => {
      const { authId } = await visitor.signUp("taken");
      await visitor.becomeOwner();
      await visitor.query("delete from auth.identities where user_id = $1", [authId]);
      await visitor.become(await visitor.register("taken"));

      expect(await visitor.isRefused("select public.ensure_app_user()")).toBe(true);
    }),
  );

  it(
    "only accepts Google accounts",
    asVisitor(async (visitor) => {
      await visitor.become(await visitor.register("someone", "email"));

      expect(await visitor.isRefused("select public.ensure_app_user()")).toBe(true);
    }),
  );
});

describe("one user and another", () => {
  it(
    "cannot see or change each other's data",
    asVisitor(async (visitor) => {
      const first = await visitor.signUp("first");
      await visitor.addEntry(first.userId);

      const second = await visitor.signUp("second");

      expect(second.userId).not.toBe(first.userId);
      expect(await visitor.visibleNotes()).toEqual([]);
      expect(await visitor.change("update day_entry set note = 'changed'")).toBe(0);
      expect(await visitor.change("delete from day_entry")).toBe(0);
      expect(
        await visitor.change("update app_user set student_id = '1' where id = $1", [first.userId]),
      ).toBe(0);
      expect(
        await visitor.isRefused(
          "insert into day_entry (user_id, entry_date, status) values ($1, '2026-01-06', 'leave')",
          [first.userId],
        ),
      ).toBe(true);

      await visitor.become(first);
      expect(await visitor.visibleNotes()).toEqual(["secret"]);
    }),
  );

  it(
    "cannot give an entry away",
    asVisitor(async (visitor) => {
      const first = await visitor.signUp("first");
      const second = await visitor.signUp("second");
      await visitor.addEntry(second.userId);

      expect(await visitor.isRefused("update day_entry set user_id = $1", [first.userId])).toBe(
        true,
      );
    }),
  );
});

describe("a user's own profile", () => {
  it(
    "can be edited, but users cannot be added or deleted",
    asVisitor(async (visitor) => {
      await visitor.signUp("me");

      expect(await visitor.change("update app_user set student_id = '6512345678'")).toBe(1);
      expect(await visitor.isRefused("delete from app_user")).toBe(true);
      expect(
        await visitor.isRefused("insert into app_user (google_sub, email) values ('x', 'x')"),
      ).toBe(true);
    }),
  );

  it.each(["google_sub", "email", "name", "auth_user_id", "id"])("keeps %s fixed", (column) =>
    asVisitor(async (visitor) => {
      await visitor.signUp("me");

      expect(await visitor.isRefused(`update app_user set ${column} = null`)).toBe(true);
    })(),
  );
});

describe("someone who has not signed in", () => {
  it.each([
    "select id from app_user",
    "select id from day_entry",
    "delete from day_entry",
    "select public.ensure_app_user()",
  ])("is refused: %s", (sql) =>
    asVisitor(async (visitor) => {
      await visitor.becomeAnonymous();

      expect(await visitor.isRefused(sql)).toBe(true);
    })(),
  );
});

it(
  "keeps optional internship fields private and independent of old profile updates",
  asVisitor(async (visitor) => {
    const first = await visitor.signUp("intern");
    await visitor.query("update app_user set company_th = 'บริษัท', working_hours = '08:30-17:30'");
    await visitor.query("update app_user set student_id = '123'");
    await visitor.signUp("other");
    expect(await visitor.query("select company_th from app_user")).toEqual([{ company_th: null }]);
    expect(await visitor.change("update app_user set company_th = null where id = $1", [first.userId])).toBe(0);
    await visitor.become(first);
    expect(await visitor.query("select company_th, working_hours, student_id from app_user")).toEqual([
      { company_th: "บริษัท", working_hours: "08:30-17:30", student_id: "123" },
    ]);
    await visitor.becomeAnonymous();
    expect(await visitor.isRefused("select company_th from app_user")).toBe(true);
    expect(await visitor.isRefused("update app_user set working_hours = null")).toBe(true);
  }),
);

it(
  "stores a confirmed schedule independently for each student and keeps existing logs",
  asVisitor(async (visitor) => {
    const first = await visitor.signUp("first-schedule");
    await visitor.addEntry(first.userId);
    const read = () => visitor.query("select working_days from app_user");
    expect(await read()).toEqual([{ working_days: null }]);
    for (const days of ["12345", "0", "6", "0123456", "23456"]) {
      await visitor.query("update app_user set working_days = $1", [days]);
      expect(await read()).toEqual([{ working_days: days }]);
    }
    await visitor.query("update app_user set company_th = 'Example'");
    expect(await visitor.visibleNotes()).toEqual(["secret"]);
    await visitor.signUp("other-schedule");
    expect(await read()).toEqual([{ working_days: null }]);
    expect(await visitor.change("update app_user set working_days = '1' where id = $1", [first.userId])).toBe(0);
    await visitor.become(first);
    expect(await read()).toEqual([{ working_days: "23456" }]);
    await visitor.becomeAnonymous();
    expect(await visitor.isRefused("select working_days from app_user")).toBe(true);
    expect(await visitor.isRefused("update app_user set working_days = '1'")).toBe(true);
  }),
);

it(
  "rejects empty, repeated, unsorted and invalid weekdays",
  asVisitor(async (visitor) => {
    await visitor.signUp("invalid-schedule");
    for (const value of ["", "11", "21", "7", "1,2", "abc"]) {
      await visitor.query("savepoint invalid_days");
      await expect(visitor.query("update app_user set working_days = $1", [value]))
        .rejects.toMatchObject({ code: "23514" });
      await visitor.query("rollback to savepoint invalid_days");
    }
  }),
);

it(
  "keeps structured addresses and daily details private and preserves legacy data",
  asVisitor(async (visitor) => {
    const first = await visitor.signUp("daily-details");
    await visitor.addEntry(first.userId);
    await visitor.query("update app_user set company_address = 'เดิม', company_postcode = '10110'");
    const read = () => visitor.query("select start_time, end_time, issues from day_entry");
    expect(await read()).toEqual([{ start_time: null, end_time: null, issues: null }]);
    await visitor.query(`update app_user set company_address_no = '12/5', company_road = 'สุขุมวิท',
      company_soi = '11', company_subdistrict = 'คลองเตย', company_district = 'วัฒนา',
      company_province = 'กรุงเทพฯ'`);
    await visitor.query("update day_entry set start_time = '22:30', end_time = '06:00', issues = 'ทดสอบ'");
    await visitor.signUp("other-student");
    expect(await read()).toEqual([]);
    expect(await visitor.change("update day_entry set issues = null")).toBe(0);
    expect(await visitor.change("update app_user set company_road = null where id = $1", [first.userId])).toBe(0);
    await visitor.become(first);
    expect(await read()).toEqual([{ start_time: "22:30:00", end_time: "06:00:00", issues: "ทดสอบ" }]);
    expect(await visitor.query("select company_address, company_postcode, company_road from app_user"))
      .toEqual([{ company_address: "เดิม", company_postcode: "10110", company_road: "สุขุมวิท" }]);
    await visitor.becomeAnonymous();
    expect(await visitor.isRefused("select company_road from app_user")).toBe(true);
    expect(await visitor.isRefused("select issues from day_entry")).toBe(true);
  }),
);

describe("document submission tracking", () => {
  const insert = "insert into document_submission(auth_user_id,document_id,status) values ($1,'pt06','signature')";
  it("keeps tracker rows private and prevents reassignment", asVisitor(async visitor => {
    const a = await visitor.signUp("tracker-a");
    await visitor.query(insert, [a.authId]);
    const b = await visitor.signUp("tracker-b");
    expect(await visitor.query("select * from document_submission")).toEqual([]);
    expect(await visitor.change("update document_submission set deadline='2027-01-01'")).toBe(0);
    expect(await visitor.isRefused(insert, [a.authId])).toBe(true);
    await visitor.become(a);
    expect(await visitor.isRefused("update document_submission set auth_user_id=$1", [b.authId])).toBe(true);
    expect(await visitor.isRefused("delete from document_submission")).toBe(true);
    await visitor.becomeAnonymous();
    expect(await visitor.isRefused("select * from document_submission")).toBe(true);
    expect(await visitor.isRefused(insert, [a.authId])).toBe(true);
  }));

  it("preserves other fields and prevents older imports undoing a reset", asVisitor(async visitor => {
    const { authId } = await visitor.signUp("tracker");
    await visitor.query(insert, [authId]);
    await visitor.query(`insert into document_submission(auth_user_id,document_id,deadline)
      values ($1,'pt06','2027-01-01') on conflict (auth_user_id,document_id)
      do update set deadline=excluded.deadline`, [authId]);
    expect(await visitor.query("select status,deadline::text from document_submission"))
      .toEqual([{ status: "signature", deadline: "2027-01-01" }]);
    await visitor.query("update document_submission set deadline=null,status='pending'");
    await visitor.query(insert + " on conflict do nothing", [authId]);
    expect(await visitor.query("select status,deadline from document_submission"))
      .toEqual([{ status: "pending", deadline: null }]);
  }));
});

it(
  "copies into missing dates only, even when another writer has already filled a target",
  asVisitor(async (visitor) => {
    const { userId } = await visitor.signUp("copy");
    await visitor.addEntry(userId);
    const insert = `insert into day_entry (user_id, entry_date, status, note)
      values ($1, '2026-01-05', 'working', 'copy'), ($1, '2026-01-06', 'working', 'copy')
      on conflict (user_id, entry_date) do nothing returning note, start_time, end_time, issues`;
    expect(await visitor.query(insert, [userId])).toEqual([
      { note: "copy", start_time: null, end_time: null, issues: null },
    ]);
    expect(await visitor.query(insert, [userId])).toEqual([]);
    expect((await visitor.visibleNotes()).sort()).toEqual(["copy", "secret"]);
  }),
);

describe("profile contacts", () => {
  const insert = `insert into profile_contact (auth_user_id, name, position, sort_order)
    values ($1, 'สมชาย', 'หัวหน้า', 0)`;

  it("keeps each person's contacts private and prevents reassignment", asVisitor(async (visitor) => {
    const first = await visitor.signUp("contacts-a");
    await visitor.query(insert, [first.authId]);
    const second = await visitor.signUp("contacts-b");

    expect(await visitor.query("select name from profile_contact")).toEqual([]);
    expect(await visitor.change("update profile_contact set name = 'changed'")).toBe(0);
    expect(await visitor.change("delete from profile_contact")).toBe(0);
    expect(await visitor.isRefused(insert, [first.authId])).toBe(true);

    await visitor.become(first);
    expect(await visitor.query("select name, position, same_as_company from profile_contact"))
      .toEqual([{ name: "สมชาย", position: "หัวหน้า", same_as_company: false }]);
    expect(await visitor.isRefused("update profile_contact set auth_user_id = $1", [second.authId]))
      .toBe(true);
    await visitor.becomeAnonymous();
    expect(await visitor.isRefused("select name from profile_contact")).toBe(true);
    expect(await visitor.isRefused(insert, [first.authId])).toBe(true);
  }));

  it("rejects invalid lengths and negative order", asVisitor(async (visitor) => {
    const { authId } = await visitor.signUp("contacts-bad");
    for (const [column, value] of [
      ["name", "x".repeat(151)],
      ["position", "x".repeat(101)],
      ["email", "x".repeat(151)],
      ["sort_order", -1],
    ] as const) {
      await visitor.query("savepoint bad_contact");
      const sql = column === "sort_order"
        ? "insert into profile_contact (auth_user_id, sort_order) values ($1, $2)"
        : `insert into profile_contact (auth_user_id, ${column}) values ($1, $2)`;
      await expect(visitor.query(sql, [authId, value])).rejects.toMatchObject({ code: "23514" });
      await visitor.query("rollback to savepoint bad_contact");
    }
  }));
});

describe("account drafts", () => {
  it("isolates drafts and rejects stale saves after deletion", asVisitor(async (visitor) => {
    const owner = await visitor.signUp("draft-owner");
    const insert = "insert into document_draft (auth_user_id, document_id, draft) values ($1,'pt02',$2)";
    const draft = { ink: "blue", values: { hours: "09:00" } };
    await visitor.query(insert, [owner.authId, draft]);
    await visitor.signUp("draft-reader");
    expect(await visitor.query("select * from document_draft")).toEqual([]);
    expect(await visitor.change("update document_draft set draft = null")).toBe(0);
    expect(await visitor.isRefused(insert, [owner.authId, draft])).toBe(true);
    await visitor.becomeAnonymous();
    expect(await visitor.isRefused("select * from document_draft")).toBe(true);
    await visitor.become(owner);
    const write = "update document_draft set draft = $1, revision = 2 where revision = 1";
    expect(await visitor.change(write, [null])).toBe(1);
    expect(await visitor.change(write, [draft])).toBe(0);
    expect(await visitor.query("select draft, revision from document_draft"))
      .toEqual([{ draft: null, revision: 2 }]);
  }));

  it("rejects malformed drafts, attachments and oversized content", asVisitor(async (visitor) => {
    const { authId } = await visitor.signUp("bad-draft");
    for (const draft of [{}, { ink: "red", values: {} }, { ink: "blue", values: { x: [] } },
      { ink: "black", values: {}, photo: "file" }, { ink: "blue", values: { x: "x".repeat(524288) } }]) {
      await visitor.query("savepoint malformed");
      await expect(visitor.query(
        "insert into document_draft (auth_user_id, document_id, draft) values ($1,'pt01',$2)",
        [authId, draft],
      )).rejects.toMatchObject({ code: "23514" });
      await visitor.query("rollback to savepoint malformed");
    }
  }));
});
