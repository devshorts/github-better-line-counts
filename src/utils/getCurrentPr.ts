export function getCurrentPr(
  window: { location: Pick<Location, "pathname"> } = globalThis.window,
): number | undefined {
  const [_, prNumber] =
    window.location.pathname.match(/\/pull\/([0-9]+?)(\/|$)/) ?? [];

  return prNumber ? Number(prNumber) : undefined;
}
