export function getCurrentRepo(
  window: { location: Pick<Location, "pathname"> } = globalThis.window,
): string | undefined {
  const [_, repo] = window.location.pathname.match(/\/.+?\/(.+?)(\/|$)/) ?? [];

  return repo;
}
