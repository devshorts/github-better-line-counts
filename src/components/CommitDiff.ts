const findAdditions = () =>
  querySelectorFirst(
    // 2023
    "#toc>*>strong:nth-child(2)",
    // 2025-10-24
    "#diff-content-parent .fgColor-success",
  );

const findDeletions = () =>
  querySelectorFirst(
    // 2023
    "#toc>*>strong:nth-child(3)",
    // 2025-10-24
    "#diff-content-parent .fgColor-danger",
  );

export const CommitDiff = createDiffComponent({
  findAnchor: findDeletions,
  findOriginalTotals: () =>
    [findAdditions(), findDeletions()].filter((element) => element != null),
});
