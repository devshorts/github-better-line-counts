import {
  categoriesStorage,
  legacyCustomListsStorage,
  legacyHideGeneratedLineCountStorage,
} from "../storage";
import { removeKeyValueCache } from "../cache";
import { LEGACY_DIFFS_CACHE_NAME } from "../global-cache";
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
  }

  await Promise.all([
    legacyCustomListsStorage.removeValue(),
    legacyHideGeneratedLineCountStorage.removeValue(),
    removeKeyValueCache(LEGACY_DIFFS_CACHE_NAME),
  ]);
}
