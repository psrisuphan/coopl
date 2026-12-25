import { globSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

/** Which folders of `src/` each layer may import. See docs/ARCHITECTURE.md. */
const ALLOWED_IMPORTS: Record<string, string[]> = {
  models: ["models"],
  interfaces: ["models"],
  rules: ["rules", "models", "data"],
  repositories: ["interfaces", "models", "rules", "data"],
  services: ["services", "interfaces", "models", "rules"],
  containers: ["services", "repositories"],
  handlers: ["containers", "services", "models", "rules"],
  controllers: ["controllers", "handlers", "containers", "models", "rules"],
  features: ["features", "controllers", "models", "rules", "data"],
};
/** Hooks that hold state or cause effects. Views leave these to controllers. */
const LOGIC_HOOKS = /\buse(State|Reducer|Effect|EffectEvent|LayoutEffect|Memo|Callback|Ref)\b/;

const layerFiles = globSync(`src/{${Object.keys(ALLOWED_IMPORTS).join(",")}}/**/*.{ts,tsx}`);
const sharedFiles = globSync("src/shared/**/*.{ts,tsx}");
const viewFiles = globSync("src/**/*.tsx");

/** "src/models/dailyLog/Entry.ts" belongs to the layer "models" and the feature "dailyLog". */
function placeOf(path: string): { layer: string; feature: string } {
  const [, layer, feature] = path.replace(/\.tsx?$/, "").split("/");
  return { layer: layer!, feature: feature! };
}

/** The files of this project that a file imports, as paths from the project folder. */
function importsOf(file: string): string[] {
  const source = readFileSync(file, "utf8");
  const paths = source.matchAll(/(?:from |import |import\(|glob<[^(]+\()"((?:\.|@\/)[^"]+)"/g);
  return [...paths].map(([, path]) =>
    path!.startsWith("@/") ? path!.replace("@", "src") : join(dirname(file), path!),
  );
}

it("finds the files", () => {
  for (const layer of Object.keys(ALLOWED_IMPORTS)) {
    expect(layerFiles.map((file) => placeOf(file).layer)).toContain(layer);
  }
  expect(sharedFiles.length).toBeGreaterThan(0);
  expect(viewFiles.length).toBeGreaterThan(0);
});

describe("layers", () => {
  it.each(layerFiles)("%s only imports what its layer may use, from its own feature", (file) => {
    const { layer, feature } = placeOf(file);
    for (const imported of importsOf(file).map(placeOf)) {
      if (imported.layer === "shared") continue;
      expect(ALLOWED_IMPORTS[layer]).toContain(imported.layer);
      expect(imported.feature).toBe(feature);
    }
  });

  it.each(sharedFiles)("%s does not depend on a feature", (file) => {
    for (const imported of importsOf(file)) expect(placeOf(imported).layer).toBe("shared");
  });

  it("only repositories talk to the database", () => {
    const users = [...layerFiles, ...globSync("src/app/**/*.{ts,tsx}")].filter((file) =>
      importsOf(file).includes("src/shared/lib/supabase"),
    );
    expect(users.length).toBeGreaterThan(0);
    for (const file of users) expect(placeOf(file).layer).toBe("repositories");
  });
});

describe("views and logic", () => {
  it.each(viewFiles)("%s has no state or effects of its own", (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(LOGIC_HOOKS);
  });

  it("everything but views is plain TypeScript", () => {
    for (const file of layerFiles.filter((file) => file.endsWith(".tsx"))) {
      expect(placeOf(file).layer).toBe("features");
    }
  });
});

it("every icon has a name in IconName, and the other way around", () => {
  const files = globSync("src/shared/assets/icons/*.svg").map((file) => basename(file, ".svg"));
  const source = readFileSync("src/shared/models/IconName.ts", "utf8");
  const names = [...source.matchAll(/\| "(\w+)"/g)].map((match) => match[1]!);
  expect(names.sort()).toEqual(files.sort());
});
