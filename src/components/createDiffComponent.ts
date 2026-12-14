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
  return "findContainer" in placement
    ? placement.findContainer()
    : placement.findDeletions();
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
   * Aborted when GitHub navigates to another diff before the counts load.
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

    try {
      const stats = await loadStats();
      if (signal.aborted) {
        spinner.remove();
        return;
      }
      const chips = CategoryChips({
        categories: stats.categories,
        onToggle: (categoryId) => {
          if (filter.selected === categoryId) filter.clear();
          else void filter.show(categoryId, stats.fileCategories);
          setSelectedChip(chips, filter.selected);
        },
      });
      chips.id = DIFF_COMPONENT_ID;
      setSelectedChip(chips, filter.selected);

      findOriginalTotals(placement).forEach((element) => {
        element.style.display = "none";
      });
      spinner.replaceWith(chips);
    } catch (err) {
      spinner.style.display = "none";
      logger.debug("Failed to calculate diff:", err);
    }
  };
}
