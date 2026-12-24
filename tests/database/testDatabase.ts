import { readdirSync, readFileSync } from "node:fs";
import { PGlite, type Transaction } from "@electric-sql/pglite";

const MIGRATIONS_FOLDER = "migrations";
const INSUFFICIENT_PRIVILEGE = "42501";

/** A PostgreSQL inside this process, with every migration applied. */
export async function createDatabase(): Promise<PGlite> {
  const database = await PGlite.create();
  await database.exec(readFileSync("tests/database/supabaseStub.sql", "utf8"));
  for (const file of readdirSync(MIGRATIONS_FOLDER).sort()) {
    await database.exec(readFileSync(`${MIGRATIONS_FOLDER}/${file}`, "utf8"));
  }
  return database;
}

/** A Supabase Auth user and the Google account behind it. */
export interface SignIn {
  authId: string;
  googleSub: string;
}

/** Sends requests as different people. Everything is undone after the test. */
export class Visitor {
  constructor(private readonly transaction: Transaction) {}

  async query<Row>(sql: string, values: unknown[] = []): Promise<Row[]> {
    return (await this.transaction.query<Row>(sql, values)).rows;
  }

  /** How many rows a change reached. */
  async change(sql: string, values: unknown[] = []): Promise<number> {
    return (await this.transaction.query(sql, values)).affectedRows ?? 0;
  }

  /** Whether the database refuses a statement for lack of permission. */
  async isRefused(sql: string, values: unknown[] = []): Promise<boolean> {
    await this.query("savepoint attempt");
    try {
      await this.query(sql, values);
      return false;
    } catch (error) {
      if ((error as { code?: string }).code !== INSUFFICIENT_PRIVILEGE) throw error;
      return true;
    } finally {
      await this.query("rollback to savepoint attempt");
    }
  }

  /** Continue as the owner of the database, who may do anything. */
  async becomeOwner(): Promise<void> {
    await this.query("reset role");
  }

  /** Continue as someone who has not signed in. */
  async becomeAnonymous(): Promise<void> {
    await this.becomeOwner();
    await this.query("set local role anon");
  }

  /** Continue as a signed-in user, the way Supabase runs their requests. */
  async become({ authId }: SignIn): Promise<void> {
    await this.becomeOwner();
    await this.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ sub: authId }),
    ]);
    await this.query("set local role authenticated");
  }

  /** Register an account with Supabase Auth, without using the site yet. */
  async register(googleSub: string, provider = "google"): Promise<SignIn> {
    await this.becomeOwner();
    const signIn = { authId: crypto.randomUUID(), googleSub };
    const identity = { email: `${googleSub}@example.invalid`, full_name: "Test User" };
    await this.query("insert into auth.users (id, email) values ($1, $2)", [
      signIn.authId,
      identity.email,
    ]);
    await this.query(
      `insert into auth.identities (provider_id, user_id, identity_data, provider)
       values ($1, $2, $3, $4)`,
      [googleSub, signIn.authId, identity, provider],
    );
    return signIn;
  }

  /** Register, sign in and open the site. Returns the account and its user id. */
  async signUp(googleSub: string): Promise<SignIn & { userId: string }> {
    const signIn = await this.register(googleSub);
    await this.become(signIn);
    await this.query("select public.ensure_app_user()");
    return { ...signIn, userId: await this.ownUserId() };
  }

  async ownUserId(): Promise<string> {
    const [user] = await this.query<{ id: string }>("select id from app_user");
    if (!user) throw new Error("This visitor has no user");
    return user.id;
  }

  async addEntry(userId: string): Promise<void> {
    await this.query(
      `insert into day_entry (user_id, entry_date, status, note)
       values ($1, '2026-01-05', 'working', 'secret')`,
      [userId],
    );
  }

  async visibleNotes(): Promise<string[]> {
    const entries = await this.query<{ note: string }>("select note from day_entry");
    return entries.map(({ note }) => note);
  }
}
