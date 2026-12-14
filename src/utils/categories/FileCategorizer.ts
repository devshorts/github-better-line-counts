import { minimatch } from "minimatch";
import type { GitAttributes } from "../gitattributes";
import {
  FALLBACK_CATEGORY_ID,
  type CategoriesConfig,
  type CategoryDefinition,
  type CategoryId,
} from "./CategoriesConfig";

interface CompiledCategory {
  id: CategoryId;
  globs: string[];
  matchLinguistGenerated: boolean;
}

/**
 * Assigns each changed file to the first category whose rules match it.
 */
export class FileCategorizer {
  private readonly compiled: CompiledCategory[];

  constructor(
    config: CategoriesConfig,
    private readonly gitAttributes?: GitAttributes,
  ) {
    this.compiled = config.categories.map(compileCategory);
  }

  categorize(filename: string): CategoryId {
    const isLinguistGenerated = this.isLinguistGenerated(filename);
    const match = this.compiled.find(
      (category) =>
        (category.matchLinguistGenerated && isLinguistGenerated) ||
        category.globs.some((glob) => matchesGlob(filename, glob)),
    );
    return match?.id ?? FALLBACK_CATEGORY_ID;
  }

  private isLinguistGenerated(filename: string): boolean {
    const evaluation = this.gitAttributes?.evaluate(filename);
    return !!evaluation?.attributes["linguist-generated"];
  }
}

function compileCategory(category: CategoryDefinition): CompiledCategory {
  return {
    id: category.id,
    globs: parsePatterns(category.patterns),
    matchLinguistGenerated: category.matchLinguistGenerated,
  };
}

export function parsePatterns(patterns: string): string[] {
  return patterns
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));
}

function matchesGlob(filename: string, glob: string): boolean {
  return minimatch(filename, glob, { dot: true, matchBase: true });
}
