export const CompareDiff = createDiffComponent({
  // 2023: GitHub's totals sit inside a sentence, so keep it and add the chips after it.
  findAnchor: () => querySelectorFirst(".toc-diff-stats"),
  findOriginalTotals: () => [],
});
