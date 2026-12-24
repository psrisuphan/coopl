import { existsSync, globSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { createDatabase } from "./testDatabase";

interface Column {
  table: string;
  column: string;
}

it("docs/database describes every table and column, and nothing else", async () => {
  const database = await createDatabase();
  const { rows } = await database.query<Column>(
    `select table_name as table, column_name as column
     from information_schema.columns where table_schema = 'public'
     order by table_name, ordinal_position`,
  );
  await database.close();

  const tables = [...new Set(rows.map(({ table }) => table))];
  const pages = readdirSync("docs/database").filter((file) => file !== "README.md");
  expect(pages).toEqual(tables.map((table) => `${table}.md`));

  for (const table of tables) {
    const page = readFileSync(`docs/database/${table}.md`, "utf8");
    const columnTable = page.split("## Columns")[1]?.split("\n#")[0] ?? "";
    const documented = [...columnTable.matchAll(/^\| `(\w+)`/gm)].map((match) => match[1]);
    expect(documented).toEqual(
      rows.filter((row) => row.table === table).map(({ column }) => column),
    );
  }
}, 30_000);

it.each(["README.md", ...globSync("docs/**/*.md")])("%s has no broken links", (file) => {
  const links = [...readFileSync(file, "utf8").matchAll(/\]\((?!https?:)([^)#]+)/g)];
  for (const [, link] of links) {
    expect(existsSync(join(dirname(file), link!)), link).toBe(true);
  }
});
