import { describe, expect, it } from "vitest";
import { getFullyHiddenDirs, getHiddenPaths } from "../fileVisibility";

describe("getHiddenPaths", () => {
  it("returns every file outside the selected category", () => {
    const fileCategories = {
      "src/a.ts": "fallback",
      "src/__tests__/a.test.ts": "tests",
      "bun.lock": "generated",
    };

    expect(getHiddenPaths(fileCategories, "tests")).toEqual([
      "src/a.ts",
      "bun.lock",
    ]);
  });
});

describe("getFullyHiddenDirs", () => {
  it("hides only directories with no visible files beneath them", () => {
    const allPaths = [
      "src/a.ts",
      "src/__tests__/a.test.ts",
      "src/generated/api/types.ts",
    ];
    const hiddenPaths = ["src/a.ts", "src/generated/api/types.ts"];

    expect(getFullyHiddenDirs(allPaths, hiddenPaths).sort()).toEqual([
      "src/generated",
      "src/generated/api",
    ]);
  });

  it("returns nothing for root-level files", () => {
    expect(getFullyHiddenDirs(["bun.lock"], ["bun.lock"])).toEqual([]);
  });
});
