import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { githubPatStorage } from "../../storage";
import { createGithubApi } from "../api";

describe("createGithubApi", () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it("authenticates with the stored token", async () => {
    await githubPatStorage.setValue("github_pat_example");

    expect(await captureAuthorization()).toBe("Bearer github_pat_example");
  });

  it("sends an anonymous request when no token is stored", async () => {
    await githubPatStorage.setValue("");

    expect(await captureAuthorization()).toBeNull();
  });
});

async function captureAuthorization(): Promise<string | null> {
  const fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({}));

  await createGithubApi().getPr({ owner: "octocat", repo: "hello", pr: 1 });

  const [url, init] = fetch.mock.calls[0]!;
  return new Request(url, init).headers.get("Authorization");
}
