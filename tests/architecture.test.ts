import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

/** Which layers each layer of a feature may import. See docs/ARCHITECTURE.md. */
const ALLOWED_IMPORTS: Record<string, string[]> = {
  models: ["models"],
  interfaces: ["models"],
  rules: ["rules", "models", "data"],
  repositories: ["repositories", "interfaces", "models", "rules", "domain", "data"],
  services: ["services", "interfaces", "models", "rules", "repositories", "domain"],
  "container.ts": ["services", "repositories"],
  handlers: ["services", "models", "rules"],
  controllers: ["controllers", "handlers", "services", "models", "rules", "repositories", "domain"],
  views: ["views", "controllers", "models", "rules", "data"],
  // The folders below are being replaced by the ones above.
  domain: ["domain", "data"],
  ui: ["ui", "controllers", "domain"],
};

const files = globSync("src/features/*/*/**/*.{ts,tsx}");

function importedLayers(file: string): string[] {
  const source = readFileSync(file, "utf8");
  const layers = Object.keys(ALLOWED_IMPORTS).concat("data").join("|");
  const importPath = new RegExp(`(?:from |import\\()"(?:\\.\\./|@/features/\\w+/)(${layers})/`, "g");
  return [...source.matchAll(importPath)].map((match) => match[1]!);
}

it("finds the feature files", () => {
  expect(files.length).toBeGreaterThan(0);
});

it.each(files)("%s only imports the layers below it", (file) => {
  const layer = file.split("/")[3]!;
  for (const imported of importedLayers(file)) {
    expect(ALLOWED_IMPORTS[layer]).toContain(imported);
  }
});

it.each(files)("%s does not import another feature", (file) => {
  const feature = file.split("/")[2]!;
  const imported = readFileSync(file, "utf8").matchAll(/"@\/features\/(\w+)\//g);
  for (const [, otherFeature] of imported) expect(otherFeature).toBe(feature);
});

it("only repositories talk to the database", () => {
  const users = globSync("src/{app,features}/**/*.{ts,tsx}").filter((file) =>
    readFileSync(file, "utf8").includes("shared/lib/supabase"),
  );

  expect(users.length).toBeGreaterThan(0);
  for (const file of users) expect(file).toContain("/repositories/");
});
