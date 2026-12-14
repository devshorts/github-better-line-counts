import type { DiffComponent } from "@/components/createDiffComponent";
import { FileFilter } from "@/components/FileFilter";
import type { RecalculateOptions, RecalculateResult } from "@/utils/github";

export default defineContentScript({
  matches: ["*://*.github.com/*"],
  runAt: "document_end",

  main(ctx) {
    const filter = new FileFilter(document);
    let page = getCurrentPage();
    let mountController = startMount(page, filter);
    ctx.onInvalidated(() => mountController.abort());

    // GitHub navigates between pages without reloading, so remount when the diff being viewed
    // changes. Switching tabs within one PR keeps the same page key and the current filter.
    // Read the event's URL: WXT fires it from the Navigation API's "navigate" event, before
    // `location` has changed.
    ctx.addEventListener(window, "wxt:locationchange", ({ newUrl }) => {
      const next = getCurrentPage(newUrl);
      if (next?.key === page?.key) return;

      mountController.abort();
      filter.clear();

      page = next;
      mountController = startMount(page, filter);
    });
  },
});

type WithoutMountId<T> = T extends unknown ? Omit<T, "mountId"> : never;

interface CurrentPage {
  key: string;
  recalculate: RecalculateOptions;
}

/**
 * GitHub renders the header at an unpredictable time after `document_end` and re-renders it when
 * switching PR tabs, which drops the chips. Keep the chips mounted for as long as the page is
 * open, checking at most once per frame after the DOM changes.
 */
function startMount(
  page: CurrentPage | undefined,
  filter: FileFilter,
): AbortController {
  const controller = new AbortController();
  if (page == null) return controller;

  const loadStats = createStatsLoader(page.recalculate);
  let frame: number | undefined;
  const tryMount = () => {
    frame = undefined;
    mountChips({ page, filter, loadStats, signal: controller.signal });
  };
  const observer = new MutationObserver(() => {
    frame ??= requestAnimationFrame(tryMount);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  controller.signal.addEventListener("abort", () => {
    observer.disconnect();
    if (frame != null) cancelAnimationFrame(frame);
  });

  tryMount();
  return controller;
}

/**
 * One request per page, shared by every remount, so a re-render while counts load does not start
 * another calculation.
 */
function createStatsLoader(
  recalculate: RecalculateOptions,
): () => Promise<RecalculateResult> {
  let stats: Promise<RecalculateResult> | undefined;
  return () => {
    stats ??= (async () => {
      const start = Date.now();
      const diff = await githubProxy.recalculateDiff(recalculate);
      logger.debug("Diff:", diff);
      logger.debug(`Diff calculated in ${Date.now() - start}ms`);
      return diff;
    })();
    return stats;
  };
}

function mountChips(options: {
  page: CurrentPage;
  filter: FileFilter;
  loadStats: () => Promise<RecalculateResult>;
  signal: AbortSignal;
}) {
  const { page, filter, loadStats, signal } = options;
  if (signal.aborted || document.getElementById(DIFF_COMPONENT_ID)) return;

  getComponent(page.recalculate)({ loadStats, filter, signal }).catch((err) => {
    logger.debug("Failed to mount line counts:", err);
  });
}

function getComponent(recalculate: RecalculateOptions): DiffComponent {
  switch (recalculate.type) {
    case "pr":
      return PrDiff;
    case "commit":
      return CommitDiff;
    case "compare":
      return CompareDiff;
  }
}

function getCurrentPage(
  url: Pick<URL, "pathname"> = location,
): CurrentPage | undefined {
  const page = { location: url };
  const repo = getCurrentRepo(page);
  const owner = getCurrentOwner(page);
  if (!repo || !owner) return undefined;

  const pr = getCurrentPr(page);
  if (pr) return createPage({ type: "pr", owner, repo, pr });

  const ref = getCurrentRef(page);
  if (ref) return createPage({ type: "commit", owner, repo, ref });

  const commitRefs = getCurrentCompare(page);
  if (commitRefs)
    return createPage({ type: "compare", owner, repo, commitRefs });

  return undefined;
}

function createPage(options: WithoutMountId<RecalculateOptions>): CurrentPage {
  return {
    key: JSON.stringify(options),
    recalculate: { ...options, mountId: Math.random() },
  };
}
