import "./CategoryChips.css";
import {
  FALLBACK_CATEGORY_ID,
  type CategoryColor,
  type CategoryId,
} from "@/utils/categories";
import type { CategoryStats } from "@/utils/github";

const COLOR_VARS: Record<CategoryColor, string> = {
  blue: "var(--fgColor-accent, #0969da)",
  orange: "var(--fgColor-severe, #bc4c00)",
  gray: "var(--fgColor-muted, #59636e)",
  purple: "var(--fgColor-done, #8250df)",
  green: "var(--fgColor-success, #1a7f37)",
  pink: "var(--fgColor-sponsors, #bf3989)",
  red: "var(--fgColor-danger, #d1242f)",
  yellow: "var(--fgColor-attention, #9a6700)",
};

/**
 * One toggle button per category. Categories without changes are left out, except the fallback.
 */
export function CategoryChips(options: {
  categories: CategoryStats[];
  onToggle: (categoryId: CategoryId) => void;
}): HTMLElement {
  const root = document.createElement("span");
  root.classList.add("github-better-line-counts-chips");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", i18n.t("diffs.chipsLabel"));

  const buttons = options.categories
    .filter(
      (category) => category.files > 0 || category.id === FALLBACK_CATEGORY_ID,
    )
    .map((category) => {
      const button = CategoryChip(category);
      button.addEventListener("click", () => options.onToggle(category.id));
      return button;
    });
  root.append(...buttons);
  return root;
}

export function setSelectedChip(
  chips: HTMLElement,
  categoryId: CategoryId | undefined,
): void {
  chips
    .querySelectorAll<HTMLButtonElement>("button[data-category-id]")
    .forEach((button) => {
      const selected = button.dataset.categoryId === categoryId;
      button.setAttribute("aria-pressed", String(selected));
    });
}

function CategoryChip(category: CategoryStats): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("github-better-line-counts-chip");
  button.dataset.categoryId = category.id;
  button.setAttribute("aria-pressed", "false");
  button.title = i18n.t("diffs.chipTitle", category.files, [
    category.files,
    category.name,
  ]);

  const dot = document.createElement("span");
  dot.classList.add("github-better-line-counts-chip-dot");
  dot.style.background = COLOR_VARS[category.color];
  dot.setAttribute("aria-hidden", "true");

  button.append(
    dot,
    ChipText("name", category.name),
    ChipText(
      "additions",
      i18n.t("diffs.additionsSymbol", [category.summary.additions]),
    ),
    ChipText(
      "deletions",
      i18n.t("diffs.deletionsSymbol", [category.summary.deletions]),
    ),
  );
  return button;
}

function ChipText(
  part: "name" | "additions" | "deletions",
  text: string,
): HTMLElement {
  const span = document.createElement("span");
  span.classList.add(`github-better-line-counts-chip-${part}`);
  span.textContent = text;
  return span;
}
