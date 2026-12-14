import { describe, expect, it } from "vitest";
import {
  createDefaultCategoriesConfig,
  hashCategoriesConfig,
  isCategoryColor,
} from "../CategoriesConfig";

describe("hashCategoriesConfig", () => {
  it("returns the same hash for equal configs", () => {
    expect(hashCategoriesConfig(createDefaultCategoriesConfig())).toBe(
      hashCategoriesConfig(createDefaultCategoriesConfig()),
    );
  });

  it("changes when a pattern changes", () => {
    expect(
      hashCategoriesConfig(createDefaultCategoriesConfig("*.snap")),
    ).not.toBe(hashCategoriesConfig(createDefaultCategoriesConfig()));
  });
});

describe("isCategoryColor", () => {
  it.each([
    ["blue", true],
    ["gray", true],
    ["magenta", false],
    ["", false],
  ])("returns %s -> %s", (value, expected) => {
    expect(isCategoryColor(value)).toBe(expected);
  });
});
