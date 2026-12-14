import { getFullyHiddenDirs, getHiddenPaths } from "@/utils/categories";

const STYLE_ELEMENT_ID = "github-better-line-counts-filter";

/**
 * Hides changed files outside a category by injecting one stylesheet, so diffs GitHub renders
 * lazily are hidden as soon as they appear.
 */
export class FileFilter {
  private readonly hashes = new Map<string, Promise<string>>();
  private selectedCategoryId: string | undefined;

  constructor(private readonly document: Document) {}

  get selected(): string | undefined {
    return this.selectedCategoryId;
  }

  async show(
    categoryId: string,
    fileCategories: Record<string, string>,
  ): Promise<void> {
    this.selectedCategoryId = categoryId;
    const hiddenPaths = getHiddenPaths(fileCategories, categoryId);
    const hiddenDirs = getFullyHiddenDirs(
      Object.keys(fileCategories),
      hiddenPaths,
    );
    const fileSelectors = await Promise.all(
      hiddenPaths.map((path) => this.fileSelectors(path)),
    );
    if (this.selectedCategoryId !== categoryId) return;

    const selectors = [
      ...fileSelectors.flat(),
      ...hiddenDirs.map(treeItemSelector),
    ];
    this.writeStyle(
      selectors.length === 0
        ? ""
        : `${selectors.join(",\n")} { display: none !important; }`,
    );
  }

  clear(): void {
    this.selectedCategoryId = undefined;
    this.document.getElementById(STYLE_ELEMENT_ID)?.remove();
  }

  /**
   * GitHub anchors each file's diff at `#diff-<sha256(path)>`. PR and compare pages put that ID on
   * the diff container; commit pages only link to it from the file header.
   */
  private async fileSelectors(path: string): Promise<string[]> {
    const hash = await this.sha256(path);
    return [
      `#diff-${hash}`,
      `div:has(> [class*="diffHeaderWrapper"] a[href="#diff-${hash}"])`,
      treeItemSelector(path),
    ];
  }

  private sha256(path: string): Promise<string> {
    let hash = this.hashes.get(path);
    if (hash == null) {
      hash = crypto.subtle
        .digest("SHA-256", new TextEncoder().encode(path))
        .then((digest) =>
          [...new Uint8Array(digest)]
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join(""),
        );
      this.hashes.set(path, hash);
    }
    return hash;
  }

  private writeStyle(css: string): void {
    let style = this.document.getElementById(STYLE_ELEMENT_ID);
    if (style == null) {
      style = this.document.createElement("style");
      style.id = STYLE_ELEMENT_ID;
      this.document.head.append(style);
    }
    style.textContent = css;
  }
}

function treeItemSelector(path: string): string {
  return `li[role="treeitem"][id="${escapeCssString(path)}"]`;
}

function escapeCssString(value: string): string {
  return value.replace(/["\\]/g, "\\$&");
}
