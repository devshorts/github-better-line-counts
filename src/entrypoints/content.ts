import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { FileFilter } from "@/components/FileFilter";
import type { RecalculateOptions } from "@/utils/github";

const MOUNT_WINDOW = 10 * SECOND;

export default defineContentScript({
  matches: ["*://*.github.com/*"],
  runAt: "document_end",

  main(ctx) {
    const filter = new FileFilter(document);
    let page = getCurrentPage();

    const mount = () => watchForMountPoint(ctx, () => mountChips(page, filter));
    mount();

    // GitHub navigates between pages without reloading, so remount when the diff being viewed
    // changes. Switching tabs within one PR keeps the same page key and the current filter.
    ctx.addEventListener(window, "wxt:locationchange", () => {
      const next = getCurrentPage();
      if (next?.key === page?.key) return;
      page = next;
      filter.clear();
      document.getElementById(DIFF_COMPONENT_ID)?.remove();
      mount();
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
function watchForMountPoint(ctx: ContentScriptContext, tryMount: () => void) {
  tryMount();
  const loop = ctx.setInterval(tryMount, SECOND);
  ctx.setTimeout(() => clearInterval(loop), MOUNT_WINDOW);
}

function mountChips(page: CurrentPage | undefined, filter: FileFilter) {
  if (page == null) return;
  const { recalculate } = page;
  const component =
    recalculate.type === "pr"
      ? PrDiff
      : recalculate.type === "commit"
        ? CommitDiff
        : CompareDiff;
  replaceCount({ recalculate, component, filter });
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
