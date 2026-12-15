/**
 * GitHub adds the mandatory `metadata: read` permission itself.
 * https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#pre-filling-fine-grained-personal-access-token-details-using-url-parameters
 */
export const FINE_GRAINED_TOKEN_URL = createUrl(
  "https://github.com/settings/personal-access-tokens/new",
  {
    name: "GitHub: Better Line Counts",
    description: "Read-only access to recalculate line counts",
    contents: "read",
    pull_requests: "read",
  },
);

export const CLASSIC_TOKEN_URL = createUrl(
  "https://github.com/settings/tokens/new",
  {
    description: "GitHub: Better Line Counts",
    scopes: "repo",
  },
);

function createUrl(base: string, params: Record<string, string>): string {
  return `${base}?${new URLSearchParams(params)}`;
}
