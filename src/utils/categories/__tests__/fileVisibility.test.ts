import { describe, expect, it } from "vitest";
import { toCategoryId } from "../CategoriesConfig";
import { getFullyHiddenDirs, getHiddenPaths } from "../fileVisibility";

describe("getHiddenPaths", () => {
  it("returns every file outside the selected category", () => {
    const fileCategories = {
      "src/a.ts": toCategoryId("fallback"),
      "src/__tests__/a.test.ts": toCategoryId("tests"),
      "bun.lock": toCategoryId("generated"),
    };

    expect(getHiddenPaths(fileCategories, toCategoryId("tests"))).toEqual([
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
