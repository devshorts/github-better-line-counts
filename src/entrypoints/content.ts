import type { ContentScriptContext } from "wxt/utils/content-script-context";
import type { DiffComponent } from "@/components/createDiffComponent";
import { FileFilter } from "@/components/FileFilter";
import type { RecalculateOptions } from "@/utils/github";

const MOUNT_WINDOW = 10 * SECOND;

export default defineContentScript({
  matches: ["*://*.github.com/*"],
  runAt: "document_end",

  main(ctx) {
    const filter = new FileFilter(document);
    let page = getCurrentPage();
    let mountController = startMount(ctx, page, filter);

    // GitHub navigates between pages without reloading, so remount when the diff being viewed
    // changes. Switching tabs within one PR keeps the same page key and the current filter.
    ctx.addEventListener(window, "wxt:locationchange", () => {
      const next = getCurrentPage();
      if (next?.key === page?.key) return;

      mountController.abort();
      filter.clear();
      document.getElementById(DIFF_COMPONENT_ID)?.remove();

      page = next;
      mountController = startMount(ctx, page, filter);
    });
  },
});

type WithoutMountId<T> = T extends unknown ? Omit<T, "mountId"> : never;

interface CurrentPage {
  key: string;
  recalculate: RecalculateOptions;
}

/**
 * GitHub renders the header after `document_end`, so retry once a second for a few seconds.
 */
function startMount(
  ctx: ContentScriptContext,
  page: CurrentPage | undefined,
  filter: FileFilter,
): AbortController {
  const controller = new AbortController();
  if (page == null) return controller;

  const tryMount = () => mountChips(page, filter, controller.signal);
  tryMount();
  const loop = ctx.setInterval(tryMount, SECOND);
  const stop = () => clearInterval(loop);
  ctx.setTimeout(stop, MOUNT_WINDOW);
  controller.signal.addEventListener("abort", stop);
  return controller;
}

function mountChips(
  page: CurrentPage,
  filter: FileFilter,
  signal: AbortSignal,
) {
  if (signal.aborted || document.getElementById(DIFF_COMPONENT_ID)) return;

  const { recalculate } = page;
  const loadStats = async () => {
    const start = Date.now();
    const diff = await githubProxy.recalculateDiff(recalculate);
    logger.debug("Diff:", diff);
    logger.debug(`Diff calculated in ${Date.now() - start}ms`);
    return diff;
  };

  void getComponent(recalculate)({ loadStats, filter, signal });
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

function getCurrentPage(): CurrentPage | undefined {
  const repo = getCurrentRepo();
  const owner = getCurrentOwner();
  if (!repo || !owner) return undefined;

  const pr = getCurrentPr();
  if (pr) return createPage({ type: "pr", owner, repo, pr });

  const ref = getCurrentRef();
  if (ref) return createPage({ type: "commit", owner, repo, ref });

  const commitRefs = getCurrentCompare();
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
