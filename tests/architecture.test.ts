import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { describe, expect, it } from "vitest";

/** Which layers each layer of a feature may import. See docs/ARCHITECTURE.md. */
const ALLOWED_IMPORTS: Record<string, string[]> = {
  models: ["models"],
  interfaces: ["models"],
  rules: ["rules", "models", "data"],
  repositories: ["interfaces", "models", "rules", "data"],
  services: ["services", "interfaces", "models", "rules"],
  "container.ts": ["services", "repositories"],
  handlers: ["container", "services", "models", "rules"],
  controllers: ["controllers", "handlers", "container", "models", "rules"],
  views: ["views", "controllers", "models", "rules", "data", "assets"],
};
/** Hooks that hold state or cause effects. Views leave these to controllers. */
const LOGIC_HOOKS = /\buse(State|Reducer|Effect|EffectEvent|LayoutEffect|Memo|Callback|Ref)\b/;

const featureFiles = globSync("src/features/*/**/*.{ts,tsx}");
const viewFiles = globSync("src/**/*.tsx");

function layerOf(file: string): string {
  return file.split("/")[3]!;
}

/** Layers of the same feature that a file imports. */
function importedLayers(file: string): string[] {
  const source = readFileSync(file, "utf8");
  const paths = [...source.matchAll(/(?:from |import\()"(\.[^"]+)"/g)].map((match) => match[1]!);
  const [, , feature, ...folders] = file.split("/").slice(0, -1);
  return paths.map((path) => {
    const target = new URL(path, `file:///${[feature, ...folders].join("/")}/`).pathname;
    return target.split("/")[2]!;
  });
}

it("finds the files", () => {
  expect(featureFiles.length).toBeGreaterThan(0);
  expect(viewFiles.length).toBeGreaterThan(0);
});

describe("layers", () => {
  it.each(featureFiles)("%s only imports what its layer may use", (file) => {
    for (const imported of importedLayers(file)) {
      expect(ALLOWED_IMPORTS[layerOf(file)]).toContain(imported);
    }
  });

  it.each(featureFiles)("%s does not import another feature", (file) => {
    const feature = file.split("/")[2]!;
    const imported = readFileSync(file, "utf8").matchAll(/"@\/features\/(\w+)\//g);
    for (const [, otherFeature] of imported) expect(otherFeature).toBe(feature);
  });

  it("only repositories talk to the database", () => {
    const users = globSync("src/{app,features,repositories}/**/*.{ts,tsx}").filter((file) =>
      readFileSync(file, "utf8").includes("shared/lib/supabase"),
    );
    expect(users.length).toBeGreaterThan(0);
    for (const file of users) expect(file).toContain("/repositories/");
  });
});

describe("views and logic", () => {
  it.each(viewFiles)("%s has no state or effects of its own", (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(LOGIC_HOOKS);
  });

  it("everything but views is plain TypeScript", () => {
    for (const file of featureFiles.filter((file) => file.endsWith(".tsx"))) {
      expect(layerOf(file)).toBe("views");
    }
  });
});

it("every icon has a name in IconName, and the other way around", () => {
  const files = globSync("src/shared/assets/icons/*.svg").map((file) => basename(file, ".svg"));
  const source = readFileSync("src/shared/models/IconName.ts", "utf8");
  const names = [...source.matchAll(/\| "(\w+)"/g)].map((match) => match[1]!);
  expect(names.sort()).toEqual(files.sort());
});
