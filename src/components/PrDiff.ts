const findAdditions = () =>
  querySelectorFirst(
    // 2023
    "#diffstat .color-fg-success",
    // 2025-10-24
    "*[data-component=PH_Navigation] .f6.text-bold.fgColor-success",
    // 2026-12-14
    "*[data-component='PageHeader.Description'] .f6.text-bold.fgColor-success",
  );

const findDeletions = () =>
  querySelectorFirst(
    // 2023
    "#diffstat .color-fg-danger",
    // 2025-10-24
    "*[data-component=PH_Navigation] .f6.text-bold.fgColor-danger",
    // 2026-12-14
    "*[data-component='PageHeader.Description'] .f6.text-bold.fgColor-danger",
  );

export const PrDiff = createDiffComponent({
  findAnchor: findDeletions,
  findOriginalTotals: () =>
    [findAdditions(), findDeletions()].filter((element) => element != null),
});
