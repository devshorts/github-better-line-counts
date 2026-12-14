import {
  categoriesStorage,
  legacyCustomListsStorage,
  legacyHideGeneratedLineCountStorage,
} from "../storage";
import { removeKeyValueCache } from "../cache";
import { commitHashDiffsCache } from "../global-cache";
import { createDefaultCategoriesConfig } from "./CategoriesConfig";

/**
 * Seed the "generated" category from the pre-category custom list, then drop the legacy keys.
 */
export async function migrateLegacySettings(): Promise<void> {
  const [legacyLists, existingConfig] = await Promise.all([
    legacyCustomListsStorage.getValue(),
    storage.getItem(categoriesStorage.key),
  ]);

  if (legacyLists != null && existingConfig == null) {
    await categoriesStorage.setValue(
      createDefaultCategoriesConfig(legacyLists.all),
    );
    // Content scripts may have cached counts computed with the default categories meanwhile
    await commitHashDiffsCache.clear();
  }

  await Promise.all([
    legacyCustomListsStorage.removeValue(),
    legacyHideGeneratedLineCountStorage.removeValue(),
    removeKeyValueCache("commit-hash-diffs"),
  ]);
}
