import type { RecalculateResult } from "@/utils/github";
import { CategoryChips, setSelectedChip } from "./CategoryChips";
import type { FileFilter } from "./FileFilter";

/**
 * Where GitHub shows a diff's totals. The chips replace GitHub's additions and deletions when the
 * page shows them on their own, or go after `findContainer` when the totals sit inside a sentence.
 */
export type DiffPlacement =
  | {
      findAdditions(): HTMLElement | undefined;
      findDeletions(): HTMLElement | undefined;
    }
  | {
      findContainer(): HTMLElement | undefined;
    };

function findAnchor(placement: DiffPlacement): HTMLElement | undefined {
  if ("findContainer" in placement) return placement.findContainer();
  // GitHub omits the deletions total when a diff only adds lines, and the reverse.
  return placement.findDeletions() ?? placement.findAdditions();
}

function findOriginalTotals(placement: DiffPlacement): HTMLElement[] {
  if ("findContainer" in placement) return [];
  return [placement.findAdditions(), placement.findDeletions()].filter(
    (element) => element != null,
  );
}

export type DiffComponent = (options: {
  loadStats: () => Promise<RecalculateResult>;
  filter: FileFilter;
  /**
   * Aborted when GitHub navigates to another diff. Removes the chips and shows GitHub's totals
   * again.
   */
  signal: AbortSignal;
}) => Promise<void>;

export function createDiffComponent(placement: DiffPlacement): DiffComponent {
  return async ({ loadStats, filter, signal }) => {
    const anchor = findAnchor(placement);
    if (anchor == null) return;

    const spinner = Spinner(GREY_COLOR);
    spinner.id = DIFF_COMPONENT_ID;
    anchor.after(spinner);
    signal.addEventListener("abort", () => spinner.remove());

    try {
      const stats = await loadStats();
      if (signal.aborted) return;

      const chips = CategoryChips({
        categories: stats.categories,
        onToggle: (categoryId) => {
          if (filter.selected === categoryId) filter.clear();
          else
            filter.show(categoryId, stats.fileCategories).catch((err) => {
              logger.debug("Failed to filter files:", err);
            });
          setSelectedChip(chips, filter.selected);
        },
      });
      chips.id = DIFF_COMPONENT_ID;
      setSelectedChip(chips, filter.selected);

      const originalTotals = findOriginalTotals(placement);
      originalTotals.forEach((element) => {
        element.style.display = "none";
      });
      spinner.replaceWith(chips);
      signal.addEventListener("abort", () => {
        chips.remove();
        originalTotals.forEach((element) => {
          element.style.removeProperty("display");
        });
      });
    } catch (err) {
      spinner.style.display = "none";
      logger.debug("Failed to calculate diff:", err);
    }
  };
}
