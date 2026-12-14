import type { RecalculateResult } from "@/utils/github";
import { CategoryChips, setSelectedChip } from "./CategoryChips";
import type { FileFilter } from "./FileFilter";

export interface DiffPlacement {
  /**
   * The chips are inserted directly after this element.
   */
  findAnchor(): HTMLElement | undefined;
  /**
   * GitHub's own totals, hidden once the chips render.
   */
  findOriginalTotals(): HTMLElement[];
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
    const anchor = placement.findAnchor();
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

      placement.findOriginalTotals().forEach((element) => {
        element.style.display = "none";
      });
      spinner.replaceWith(chips);
    } catch (err) {
      spinner.style.display = "none";
      logger.debug("Failed to calculate diff:", err);
    }
  };
}
