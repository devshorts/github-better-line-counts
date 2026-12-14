import {
  createDefaultCategoriesConfig,
  parseCategoriesConfig,
  type CategoriesConfig,
} from "./categories/CategoriesConfig";

export const githubPatStorage = storage.defineItem<string>("local:githubPat", {
  fallback: import.meta.env.VITE_DEFAULT_TOKEN ?? "",
});

export const categoriesStorage = storage.defineItem<CategoriesConfig>(
  "local:categories",
  { fallback: createDefaultCategoriesConfig() },
);

export async function loadCategoriesConfig(): Promise<CategoriesConfig> {
  return parseCategoriesConfig(await categoriesStorage.getValue());
}

/**
 * Settings from before categories existed. Read once by `migrateLegacySettings`, then removed.
 */
export const legacyCustomListsStorage = storage.defineItem<{ all: string }>(
  "local:customLists",
);
export const legacyHideGeneratedLineCountStorage = storage.defineItem<boolean>(
  "local:hideGeneratedLineCount",
);
