export const CATEGORY_COLORS = [
  "blue",
  "orange",
  "gray",
  "purple",
  "green",
  "pink",
  "red",
  "yellow",
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];

export type CategoryId = string & { readonly __brand: "CategoryId" };

export function toCategoryId(value: string): CategoryId {
  return value as CategoryId;
}

/**
 * A user-defined bucket of files, matched by minimatch globs.
 */
export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  color: CategoryColor;
  /**
   * Newline-separated minimatch globs. Blank lines and lines starting with `#` are ignored.
   * Patterns without a `/` match against the file's basename at any depth.
   */
  patterns: string;
  /**
   * When `true`, files marked `linguist-generated` in the repo's `.gitattributes` also belong to
   * this category.
   */
  matchLinguistGenerated: boolean;
}

/**
 * The bucket for files that match no category.
 */
export interface FallbackCategory {
  name: string;
  color: CategoryColor;
}

export interface CategoriesConfig {
  /**
   * Ordered by priority: a file belongs to the first category that matches it.
   */
  categories: CategoryDefinition[];
  fallback: FallbackCategory;
}

export const FALLBACK_CATEGORY_ID = toCategoryId("fallback");

export const DEFAULT_GENERATED_PATTERNS = `*.lock
*.lock.*
*-lock*`;

export const DEFAULT_TEST_PATTERNS = `**/__tests__/**
**/*.test.*
**/*.spec.*
**/*_test.*
**/test/**
**/tests/**`;

export function createDefaultCategoriesConfig(
  generatedPatterns: string = DEFAULT_GENERATED_PATTERNS,
): CategoriesConfig {
  return {
    categories: [
      {
        id: toCategoryId("generated"),
        name: "generated",
        color: "gray",
        patterns: generatedPatterns,
        matchLinguistGenerated: true,
      },
      {
        id: toCategoryId("tests"),
        name: "tests",
        color: "orange",
        patterns: DEFAULT_TEST_PATTERNS,
        matchLinguistGenerated: false,
      },
    ],
    fallback: { name: "core", color: "blue" },
  };
}

export function createCategory(
  id: CategoryId,
  existing: CategoryDefinition[],
): CategoryDefinition {
  const usedColors = new Set(existing.map((category) => category.color));
  const color =
    CATEGORY_COLORS.find((candidate) => !usedColors.has(candidate)) ?? "gray";
  return {
    id,
    name: `category ${existing.length + 1}`,
    color,
    patterns: "",
    matchLinguistGenerated: false,
  };
}
