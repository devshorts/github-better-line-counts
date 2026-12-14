import { createKeyValueCache } from "./cache";
import type { RecalculateResult } from "./github";

/**
 * The cache name used before categories existed. Deleted by `migrateLegacySettings`.
 */
export const LEGACY_DIFFS_CACHE_NAME = "commit-hash-diffs";

export const commitHashDiffsCache =
  createKeyValueCache<RecalculateResult>("category-diffs");
