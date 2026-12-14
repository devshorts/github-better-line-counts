import { describe, expect, it } from "vitest";
import { GitAttributes } from "../../gitattributes";
import {
  FALLBACK_CATEGORY_ID,
  createDefaultCategoriesConfig,
  toCategoryId,
  type CategoriesConfig,
} from "../CategoriesConfig";
import { FileCategorizer, parsePatterns } from "../FileCategorizer";

describe("FileCategorizer", () => {
  const defaults = createDefaultCategoriesConfig();

  it.each([
    ["bun.lock", "generated"],
    ["packages/app/pnpm-lock.yaml", "generated"],
    ["src/utils/__tests__/service.test.ts", "tests"],
    ["src/service.spec.ts", "tests"],
    ["pkg/server/handler_test.go", "tests"],
    ["test/fixtures/data.json", "tests"],
    ["packages/wxt/e2e/tests/user-config.ts", "tests"],
    ["src/utils/github/service.ts", FALLBACK_CATEGORY_ID],
    ["README.md", FALLBACK_CATEGORY_ID],
  ])("puts %s in %s with the default config", (filename, expected) => {
    const categorizer = new FileCategorizer(defaults);

    expect(categorizer.categorize(filename)).toBe(expected);
  });

  it("uses the first matching category when several match", () => {
    const categorizer = new FileCategorizer(defaults);

    expect(categorizer.categorize("src/__tests__/snapshots.lock")).toBe(
      "generated",
    );
  });

  it("matches linguist-generated files only for categories that opt in", () => {
    const gitAttributes = new GitAttributes(
      "src/generated/** linguist-generated",
    );
    const config: CategoriesConfig = {
      categories: [
        {
          id: toCategoryId("docs"),
          name: "docs",
          color: "purple",
          patterns: "*.md",
          matchLinguistGenerated: false,
        },
        {
          id: toCategoryId("generated"),
          name: "generated",
          color: "gray",
          patterns: "",
          matchLinguistGenerated: true,
        },
      ],
      fallback: { name: "core", color: "blue" },
    };
    const categorizer = new FileCategorizer(config, gitAttributes);

    expect(categorizer.categorize("src/generated/api.d.ts")).toBe("generated");
    expect(categorizer.categorize("src/generated/README.md")).toBe("docs");
  });

  it("ignores linguist-generated=false", () => {
    const gitAttributes = new GitAttributes("*.ts linguist-generated=false");
    const categorizer = new FileCategorizer(defaults, gitAttributes);

    expect(categorizer.categorize("src/index.ts")).toBe(FALLBACK_CATEGORY_ID);
  });
});

describe("parsePatterns", () => {
  it("drops blank lines and comments and trims whitespace", () => {
    expect(parsePatterns("  *.lock  \n\n# vendored\n**/vendor/**\n")).toEqual([
      "*.lock",
      "**/vendor/**",
    ]);
  });
});
