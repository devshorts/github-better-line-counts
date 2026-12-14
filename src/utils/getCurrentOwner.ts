export function getCurrentOwner(
  window: { location: Pick<Location, "pathname"> } = globalThis.window,
): string | undefined {
  const [_, owner] = window.location.pathname.match(/\/(.+?)(\/|$)/) ?? [];

  return owner;
}
