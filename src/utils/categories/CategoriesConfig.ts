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

export function isCategoryColor(value: string): value is CategoryColor {
  return (CATEGORY_COLORS as readonly string[]).includes(value);
}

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

/**
 * Validate a config read from storage, falling back to the defaults when it does not match the
 * current shape.
 */
export function parseCategoriesConfig(value: unknown): CategoriesConfig {
  return isCategoriesConfig(value) ? value : createDefaultCategoriesConfig();
}

function isCategoriesConfig(value: unknown): value is CategoriesConfig {
  if (!isRecord(value) || !Array.isArray(value.categories)) return false;
  if (!isNameAndColor(value.fallback)) return false;
  if (!value.categories.every(isCategoryDefinition)) return false;

  const ids = value.categories.map((category) => category.id);
  return (
    new Set(ids).size === ids.length && !ids.includes(FALLBACK_CATEGORY_ID)
  );
}

function isNameAndColor(
  value: unknown,
): value is Record<string, unknown> & FallbackCategory {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.color === "string" &&
    isCategoryColor(value.color)
  );
}

function isCategoryDefinition(value: unknown): value is CategoryDefinition {
  return (
    isNameAndColor(value) &&
    typeof value.id === "string" &&
    typeof value.patterns === "string" &&
    typeof value.matchLinguistGenerated === "boolean"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * A short, stable fingerprint of a config, so cached counts belong to the config that produced
 * them. FNV-1a over the JSON form.
 */
export function hashCategoriesConfig(config: CategoriesConfig): string {
  let hash = 0x811c9dc5;
  for (const char of JSON.stringify(config)) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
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
