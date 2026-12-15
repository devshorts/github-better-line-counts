import { describe, expect, it } from "vitest";
import { FINE_GRAINED_TOKEN_URL } from "../tokenCreationUrls";

const MAX_TOKEN_NAME_LENGTH = 40;

describe("FINE_GRAINED_TOKEN_URL", () => {
  const params = new URL(FINE_GRAINED_TOKEN_URL).searchParams;

  it("requests read access to contents and pull requests only", () => {
    const { name, description, ...permissions } = Object.fromEntries(params);

    expect(name).toBeTruthy();
    expect(description).toBeTruthy();
    expect(permissions).toEqual({ contents: "read", pull_requests: "read" });
  });

  it("uses a name within GitHub's length limit", () => {
    expect(params.get("name")?.length).toBeLessThanOrEqual(
      MAX_TOKEN_NAME_LENGTH,
    );
  });
});
