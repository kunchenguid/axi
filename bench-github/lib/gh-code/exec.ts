import { execFileSync } from "node:child_process";

const MCP_URL = "https://api.githubcopilot.com/mcp/";

function getToken(): string {
  const token = process.env.GH_TOKEN;
  if (!token) throw new Error("GH_TOKEN environment variable is required");
  return token;
}

/**
 * Run curl with the token as an Authorization header it reads from a config on
 * stdin. Arguments show in the process list and in the message Node throws when
 * curl fails, and agents print those errors into transcripts, so the token is
 * never an argument and errors are rebuilt without it.
 */
function curlWithToken(token: string, args: string[]): string {
  if (/[\r\n]/.test(token)) throw new Error("GH_TOKEN must be a single line");
  const quoted = token.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  try {
    return execFileSync("curl", ["-s", "-K", "-", ...args], {
      encoding: "utf-8",
      timeout: 30000,
      input: `header = "Authorization: Bearer ${quoted}"\n`,
    });
  } catch (err) {
    const e = err as { message?: string; status?: number | null; signal?: string | null; code?: string };
    const reason = e.code ?? (e.signal ? `signal ${e.signal}` : `exit status ${e.status}`);
    const detail = String(e.message ?? "").split(token).join("[REDACTED]");
    throw new Error(`curl request failed (${reason}): ${detail}`);
  }
}

/** Call a tool on the GitHub MCP server via HTTP and return parsed result. */
export function callMcpTool<T = any>(toolName: string, args: Record<string, unknown>): T {
  const token = getToken();

  const body = JSON.stringify({
    jsonrpc: "2.0",
    method: "tools/call",
    params: { name: toolName, arguments: args },
    id: 1,
  });

  const raw = curlWithToken(token, [
    "-X", "POST", MCP_URL,
    "-H", "Content-Type: application/json",
    "-d", body,
  ]);

  // The MCP endpoint returns SSE format: "event: message\ndata: {...}\n"
  // Extract JSON from the "data:" line.
  let jsonStr = raw;
  const dataMatch = raw.match(/^data: (.+)$/m);
  if (dataMatch) {
    jsonStr = dataMatch[1];
  }

  const response = JSON.parse(jsonStr);
  if (response.error) throw new Error(response.error.message);

  // MCP tool results come as content array with text fields
  const content = response.result?.content;
  if (content && content[0]?.text) {
    return JSON.parse(content[0].text) as T;
  }
  return response.result as T;
}

/** Call the GitHub REST API directly via curl. */
export function githubApi<T = any>(path: string): T {
  const token = getToken();

  const result = curlWithToken(token, [
    "-H", "Accept: application/vnd.github+json",
    `https://api.github.com${path}`,
  ]);

  return JSON.parse(result) as T;
}
