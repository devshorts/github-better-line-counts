import type { CategoryId } from "./CategoriesConfig";

/**
 * Files to hide when only `selectedCategoryId` should be visible.
 */
export function getHiddenPaths(
  fileCategories: Record<string, CategoryId>,
  selectedCategoryId: CategoryId,
): string[] {
  return Object.entries(fileCategories)
    .filter(([, categoryId]) => categoryId !== selectedCategoryId)
    .map(([path]) => path);
}

/**
 * Directories whose every changed file is hidden, so the file tree can hide them too.
 */
export function getFullyHiddenDirs(
  allPaths: string[],
  hiddenPaths: string[],
): string[] {
  const hidden = new Set(hiddenPaths);
  const visibleDirs = new Set(
    allPaths.filter((p) => !hidden.has(p)).flatMap(getAncestorDirs),
  );
  const hiddenDirs = new Set(hiddenPaths.flatMap(getAncestorDirs));
  return [...hiddenDirs].filter((dir) => !visibleDirs.has(dir));
}

function getAncestorDirs(path: string): string[] {
  const segments = path.split("/").slice(0, -1);
  return segments.map((_, index) => segments.slice(0, index + 1).join("/"));
}
