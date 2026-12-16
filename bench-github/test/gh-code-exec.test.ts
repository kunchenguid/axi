// Intent: the gh-code helper the code-mode agent runs must never expose the
// GitHub token on curl's command line or in the error a failed request throws,
// because agent transcripts carry those errors to model providers and to disk.
// Every check uses a made-up token and no network.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { callMcpTool, githubApi } from "../lib/gh-code/exec.js";

// Shaped like a classic personal access token, but invented.
const FAKE_TOKEN = "ghp_FakeTokenForLeakCheck0000000000000000";

const savedEnv = { ...process.env };
let scratch: string;

beforeEach(() => {
  scratch = mkdtempSync(join(tmpdir(), "gh-code-exec-"));
  process.env.GH_TOKEN = FAKE_TOKEN;
});

afterEach(() => {
  process.env = { ...savedEnv };
  rmSync(scratch, { recursive: true, force: true });
});

function everythingIn(err: unknown): string {
  const e = err as Record<string, unknown>;
  const own = Object.fromEntries(Object.getOwnPropertyNames(e).map((k) => [k, e[k]]));
  return JSON.stringify(own) + String(e.stack) + String(e.message);
}

describe("gh-code exec when curl fails", () => {
  // Real curl, sent to a proxy on a closed local port, fails the way a
  // network error does without leaving the machine.
  beforeEach(() => {
    const deadProxy = "http://127.0.0.1:1";
    for (const k of ["HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"]) process.env[k] = deadProxy;
    delete process.env.NO_PROXY;
    delete process.env.no_proxy;
  });

  it("githubApi throws an error that does not contain the token", () => {
    let thrown: unknown;
    try {
      githubApi("/repos/octocat/hello-world");
    } catch (err) {
      thrown = err;
    }
    expect(thrown).toBeInstanceOf(Error);
    expect(everythingIn(thrown)).not.toContain(FAKE_TOKEN);
  });

  it("callMcpTool throws an error that does not contain the token", () => {
    let thrown: unknown;
    try {
      callMcpTool("get_me", {});
    } catch (err) {
      thrown = err;
    }
    expect(thrown).toBeInstanceOf(Error);
    expect(everythingIn(thrown)).not.toContain(FAKE_TOKEN);
  });
});

describe("gh-code exec request", () => {
  // A stand-in curl first on PATH records the arguments and stdin it was given,
  // which is what any other process on the machine could see or what curl reads.
  let argsFile: string;
  let stdinFile: string;

  beforeEach(() => {
    argsFile = join(scratch, "args");
    stdinFile = join(scratch, "stdin");
    const fakeCurl = join(scratch, "curl");
    writeFileSync(
      fakeCurl,
      `#!/bin/sh\nprintf '%s\\n' "$@" > "${argsFile}"\ncat > "${stdinFile}"\necho '{"login":"octocat"}'\n`,
    );
    chmodSync(fakeCurl, 0o755);
    process.env.PATH = `${scratch}:${savedEnv.PATH}`;
  });

  it("githubApi keeps the token off curl's command line and sends it as the Authorization header", () => {
    expect(githubApi("/user")).toEqual({ login: "octocat" });
    expect(readFileSync(argsFile, "utf-8")).not.toContain(FAKE_TOKEN);
    expect(readFileSync(stdinFile, "utf-8")).toBe(`header = "Authorization: Bearer ${FAKE_TOKEN}"\n`);
  });

  it("callMcpTool keeps the token off curl's command line and sends it as the Authorization header", () => {
    callMcpTool("get_me", {});
    expect(readFileSync(argsFile, "utf-8")).not.toContain(FAKE_TOKEN);
    expect(readFileSync(stdinFile, "utf-8")).toBe(`header = "Authorization: Bearer ${FAKE_TOKEN}"\n`);
  });
});
