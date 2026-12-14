import {
  FALLBACK_CATEGORY_ID,
  FileCategorizer,
  hashCategoriesConfig,
  type CategoriesConfig,
  type CategoryColor,
  type CategoryId,
} from "../categories";
import { GitAttributes } from "../gitattributes";
import { categoriesStorage } from "../storage";
import type { GithubApi } from "./api";
import type { DiffEntry, User } from "./types";

export interface GithubService {
  recalculateDiff(options: RecalculateOptions): Promise<RecalculateResult>;
  getUser(token: string): Promise<User>;
}

export function createGithubService(api: GithubApi): GithubService {
  const mountCache: { [mountId: number]: RecalculateResult } = {};

  /**
   * Returns a list of generated files that should be excluded from diff counts.
   *
   * Eventually, this will be based on your .gitattributes file.
   */
  async function getGitAttributes(options: {
    ref: string;
    repo: string;
    owner: string;
  }): Promise<GitAttributes | undefined> {
    const text = await api.getGitAttributesFile(options);
    if (text === undefined) {
      logger.debug("No .gitattributes file for this repo and commit");
      return undefined;
    }
    const gitAttributes = new GitAttributes(text);
    logger.debug("Git Attributes:");
    logger.debug(gitAttributes.text);
    logger.debug(gitAttributes.ast);
    return gitAttributes;
  }

  /**
   * Get the commit hash for the current page. Used to look up gitattributes.
   */
  async function getCurrentCommit(
    options: RecalculateOptions,
  ): Promise<string> {
    if (options.type === "pr") {
      const fullPr = await api.getPr(options);
      logger.debug("Full PR:", fullPr);
      return fullPr.head.sha;
    }

    if (options.type === "commit") {
      const fullCommit = await api.getCommit(options);
      logger.debug("Full commit:", fullCommit);
      return fullCommit.sha;
    }

    if (options.type === "compare") {
      const fullCommit = await api.getCommit({
        ...options,
        ref: options.commitRefs[0],
      });
      logger.debug("Full base commit:", fullCommit);
      return fullCommit.sha;
    }

    throw Error(
      `Not implemented: getCurrentCommit(${JSON.stringify(options)})`,
    );
  }

  function calculateDiffForFiles(files: DiffEntry[]): DiffSummary {
    let changes = 0,
      additions = 0,
      deletions = 0;

    for (const file of files) {
      changes += file.changes;
      additions += file.additions;
      deletions += file.deletions;
    }

    return { changes, additions, deletions };
  }

  async function getChangedFiles(
    options: RecalculateOptions,
  ): Promise<DiffEntry[]> {
    if (options.type === "pr") return api.getAllPrFiles(options);

    if (options.type === "commit") {
      const commit = await api.getCommit(options);
      return commit.files;
    }

    if (options.type === "compare") {
      const comparison = await api.compareCommits(options);
      return comparison.files;
    }

    throw Error(`Not implemented: getChangedFiles(${JSON.stringify(options)})`);
  }

  function summarizeCategories(
    config: CategoriesConfig,
    files: DiffEntry[],
    fileCategories: Record<string, CategoryId>,
  ): CategoryStats[] {
    const definitions = [
      { id: FALLBACK_CATEGORY_ID, ...config.fallback },
      ...config.categories,
    ];
    return definitions.map(({ id, name, color }) => {
      const categoryFiles = files.filter(
        (file) => fileCategories[file.filename] === id,
      );
      return {
        id,
        name,
        color,
        files: categoryFiles.length,
        summary: calculateDiffForFiles(categoryFiles),
      };
    });
  }

  function getCacheKey(
    currentRef: string,
    options: RecalculateOptions,
    config: CategoriesConfig,
  ): string {
    const diffKey =
      options.type === "compare"
        ? `${options.commitRefs[0]}...${options.commitRefs[1]}`
        : currentRef;
    return `${hashCategoriesConfig(config)}:${diffKey}`;
  }

  return {
    async recalculateDiff(options) {
      // Cache the result if the same content script tries to get the result multiple times.
      const mountCached = mountCache[options.mountId];
      if (mountCached) {
        logger.debug("[recalculateDiff] Using mount cache");
        return mountCached;
      }

      const [ref, config] = await Promise.all([
        getCurrentCommit(options),
        categoriesStorage.getValue(),
      ]);
      const cacheKey = getCacheKey(ref, options, config);
      const cached = await commitHashDiffsCache.get(cacheKey);
      if (cached) {
        logger.debug("[recalculateDiff] Using cached result");
        mountCache[options.mountId] = cached;
        return cached;
      }

      // 10s sleep for testing loading UI
      // await sleep(10e3);

      const [gitAttributes, changedFiles] = await Promise.all([
        getGitAttributes({ ...options, ref }),
        getChangedFiles(options),
      ]);
      logger.debug(`Found ${changedFiles.length} files`);

      const categorizer = new FileCategorizer(config, gitAttributes);
      const fileCategories = Object.fromEntries(
        changedFiles.map((diff) => [
          diff.filename,
          categorizer.categorize(diff.filename),
        ]),
      );
      logger.debug("File categories:", fileCategories);

      const result: RecalculateResult = {
        all: calculateDiffForFiles(changedFiles),
        categories: summarizeCategories(config, changedFiles, fileCategories),
        fileCategories,
      };
      await commitHashDiffsCache.set(cacheKey, result, 2 * HOUR);

      mountCache[options.mountId] = result;
      return result;
    },

    getUser: api.getUser,
  };
}

// Types

export type RecalculateOptions =
  | RecalculatePrOptions
  | RecalculateCommitOptions
  | RecalculateCompareOptions;

export interface RecalculatePrOptions {
  mountId: number;
  type: "pr";
  owner: string;
  repo: string;
  pr: number;
}

export interface RecalculateCommitOptions {
  mountId: number;
  type: "commit";
  owner: string;
  repo: string;
  ref: string;
}

export interface RecalculateCompareOptions {
  mountId: number;
  type: "compare";
  owner: string;
  repo: string;
  commitRefs: [string, string];
}

export interface RecalculateResult {
  all: DiffSummary;
  /**
   * The fallback category first, then the configured categories in priority order.
   */
  categories: CategoryStats[];
  /**
   * Category ID for each changed file, keyed by path.
   */
  fileCategories: Record<string, CategoryId>;
}

export interface CategoryStats {
  id: CategoryId;
  name: string;
  color: CategoryColor;
  files: number;
  summary: DiffSummary;
}

export interface DiffSummary {
  additions: number;
  deletions: number;
  changes: number;
}
