export function getCurrentRef(
  window: { location: Pick<Location, "pathname"> } = globalThis.window,
): string | undefined {
  const [_, ref] =
    window.location.pathname.match(/\/commit\/(\S+?)(\/|$)/) ?? [];

  return ref;
}
