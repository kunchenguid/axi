// Intent: saved transcripts and the judge's input never carry the GitHub token
// the agent's shell holds, even if the agent printed it.
import { describe, expect, it } from "vitest";
import { redactSecret } from "../src/runner.js";

const FAKE_TOKEN = "ghp_FakeTokenForLeakCheck0000000000000000";

describe("redactSecret", () => {
  it("replaces every copy of the token", () => {
    const transcript = `{"output":"GH_TOKEN=${FAKE_TOKEN}"}\n{"output":"Bearer ${FAKE_TOKEN}"}`;
    expect(redactSecret(transcript, FAKE_TOKEN)).toBe(
      '{"output":"GH_TOKEN=[REDACTED]"}\n{"output":"Bearer [REDACTED]"}',
    );
  });

  it("leaves text alone when no token is set", () => {
    expect(redactSecret("no secrets here", undefined)).toBe("no secrets here");
  });
});
