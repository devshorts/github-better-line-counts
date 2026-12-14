import { beforeEach, describe, expect, it } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import {
  categoriesStorage,
  legacyCustomListsStorage,
  legacyHideGeneratedLineCountStorage,
} from "../../storage";
import {
  createDefaultCategoriesConfig,
  type CategoriesConfig,
} from "../CategoriesConfig";
import { migrateLegacySettings } from "../migrateLegacySettings";

describe("migrateLegacySettings", () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it("seeds the generated category from the legacy custom list", async () => {
    await legacyCustomListsStorage.setValue({ all: "*.snap\n**/vendor/**" });
    await legacyHideGeneratedLineCountStorage.setValue(true);

    await migrateLegacySettings();

    const config = await categoriesStorage.getValue();
    expect(config).toEqual(
      createDefaultCategoriesConfig("*.snap\n**/vendor/**"),
    );
    expect(await legacyCustomListsStorage.getValue()).toBeNull();
    expect(await legacyHideGeneratedLineCountStorage.getValue()).toBeNull();
  });

  it("keeps categories the user already saved", async () => {
    const saved: CategoriesConfig = {
      categories: [],
      fallback: { name: "everything", color: "green" },
    };
    await categoriesStorage.setValue(saved);
    await legacyCustomListsStorage.setValue({ all: "*.snap" });

    await migrateLegacySettings();

    expect(await categoriesStorage.getValue()).toEqual(saved);
  });

  it("leaves the defaults in place on a fresh install", async () => {
    await migrateLegacySettings();

    expect(await categoriesStorage.getValue()).toEqual(
      createDefaultCategoriesConfig(),
    );
  });
});
