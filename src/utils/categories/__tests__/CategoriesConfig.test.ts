import { describe, expect, it } from "vitest";
import {
  createDefaultCategoriesConfig,
  hashCategoriesConfig,
  isCategoryColor,
  parseCategoriesConfig,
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

describe("parseCategoriesConfig", () => {
  it("keeps a valid config", () => {
    const config = createDefaultCategoriesConfig("*.snap");

    expect(parseCategoriesConfig(config)).toEqual(config);
  });

  it.each([
    ["null", null],
    ["a legacy custom list", { all: "*.lock" }],
    [
      "an unknown color",
      {
        ...createDefaultCategoriesConfig(),
        fallback: { name: "core", color: "magenta" },
      },
    ],
    [
      "a category missing its patterns",
      {
        ...createDefaultCategoriesConfig(),
        categories: [{ id: "x", name: "x", color: "blue" }],
      },
    ],
    [
      "duplicate category ids",
      {
        ...createDefaultCategoriesConfig(),
        categories: [
          ...createDefaultCategoriesConfig().categories,
          createDefaultCategoriesConfig().categories[0],
        ],
      },
    ],
    [
      "a category using the fallback id",
      {
        ...createDefaultCategoriesConfig(),
        categories: [
          {
            id: "fallback",
            name: "x",
            color: "blue",
            patterns: "",
            matchLinguistGenerated: false,
          },
        ],
      },
    ],
  ])("falls back to the defaults for %s", (_, value) => {
    expect(parseCategoriesConfig(value)).toEqual(
      createDefaultCategoriesConfig(),
    );
  });
});
