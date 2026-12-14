import type { DiffComponent } from "@/components/createDiffComponent";
import type { FileFilter } from "@/components/FileFilter";
import type { RecalculateOptions } from "./github";

/**
 * Calculate the per-category counts and add them to the page.
 */
export function replaceCount(options: {
  recalculate: RecalculateOptions;
  component: DiffComponent;
  filter: FileFilter;
}) {
  const existing = document.getElementById(DIFF_COMPONENT_ID);
  if (existing) return;

  const loadStats = async () => {
    const start = Date.now();
    const diff = await githubProxy.recalculateDiff(options.recalculate);
    logger.debug("Diff:", diff);
    logger.debug(`Diff calculated in ${Date.now() - start}ms`);
    return diff;
  };

  void options.component({ loadStats, filter: options.filter });
}
