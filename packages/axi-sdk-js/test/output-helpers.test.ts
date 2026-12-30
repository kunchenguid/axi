import { encode } from "@toon-format/toon";
import { describe, expect, it } from "vitest";
import {
  AxiError,
  listOutput,
  projectFields,
  runAxiCli,
  truncateText,
} from "../src/index.js";
import { prepareOutput } from "../src/output-helpers.js";
import { collapseHomeDirectory, renderOutput } from "../src/output.js";

const fullCommand = "tasks list --full";
const hint = "Run `tasks list --full` to see complete text";
const genericHint = "Run the same command with `--full` to see complete text";

async function run(argv: string[], handler: () => Record<string, unknown>) {
  const previous = process.exitCode;
  let output = "";
  try {
    process.exitCode = 0;
    await runAxiCli({
      argv,
      description: "Manage tasks",
      topLevelHelp: "",
      home: handler,
      commands: { list: handler },
      stdout: { write: (chunk) => (output += chunk) },
    });
    return { output, exitCode: process.exitCode };
  } finally {
    process.exitCode = previous;
  }
}

describe("truncateText", () => {
  it("counts code points and keeps the marker out of the preview", () => {
    const text = "😀".repeat(1000);
    expect(truncateText(text + "x")).toEqual({
      value: text,
      truncated: true,
      totalChars: 1001,
    });
    expect(truncateText(text)).toEqual({
      value: text,
      truncated: false,
      totalChars: 1000,
    });
    expect(renderOutput({ body: truncateText("ok", { fullCommand }) })).toBe(
      "body: ok",
    );
  });

  it.each([0, -1, 1.5, Infinity, NaN])("rejects limit %s", (limit) => {
    expect(() => truncateText("text", { limit })).toThrow(RangeError);
  });

  it("renders nested previews and appends one hint without changing the input", () => {
    const body = truncateText("a😀b", { limit: 2, fullCommand });
    const rows = Object.freeze([
      Object.freeze({ body }),
      { body: truncateText("abc", { limit: 1 }) },
      { body: truncateText("ok", { fullCommand: "other" }) },
    ]);
    const output = Object.freeze({ rows, help: "first" });
    expect(renderOutput(output)).toBe(
      [
        "rows[3]{body}:",
        '  "a😀... (truncated, 3 chars total)"',
        '  "a... (truncated, 3 chars total)"',
        "  ok",
        "help[2]: first," + genericHint,
      ].join("\n"),
    );
    expect(rows[0].body).toBe(body);
  });

  it("deduplicates hints and falls back when commands disagree or are absent", () => {
    const body = truncateText("ab", { limit: 1, fullCommand });
    const other = truncateText("cd", { limit: 1, fullCommand: "other" });
    const help = Object.freeze(["first", hint]);
    expect(renderOutput({ body, again: body, help })).toContain(
      "help[2]: first," + hint,
    );
    expect(renderOutput({ body, other, help: ["first"] })).toContain(
      "help[2]: first," + genericHint,
    );
    expect(renderOutput({ body, help: null })).toContain("help[1]: " + hint);
    expect(renderOutput({ body: truncateText("ab", { limit: 1 }) })).toBe(
      'body: "a... (truncated, 2 chars total)"\nhelp[1]: ' + genericHint,
    );
  });

  it("leaves lookalikes, dates, custom serialization and classes to TOON", () => {
    class Task {
      id = 42;
    }
    const original = {
      copy: { ...truncateText("abc", { limit: 1 }) },
      date: new Date(0),
      custom: { toJSON: () => "custom" },
      task: new Task(),
    };
    expect(prepareOutput(original)).toBe(original);
    expect(renderOutput(original)).toBe(encode(original));
    expect(renderOutput({ ...original, body: truncateText("ok") })).toBe(
      encode({ ...original, body: "ok" }),
    );
  });

  it("works in commands and preserves the home header", async () => {
    const handler = () => ({ body: truncateText("abc", { limit: 2 }) });
    const output =
      'body: "ab... (truncated, 3 chars total)"\nhelp[1]: ' +
      genericHint +
      "\n";
    expect(await run(["list"], handler)).toEqual({ exitCode: 0, output });
    const bin = collapseHomeDirectory(process.argv[1] ?? "");
    expect(await run([], handler)).toEqual({
      exitCode: 0,
      output: encode({ bin, description: "Manage tasks" }) + "\n" + output,
    });
  });

  it("encodes a preview returned as the whole output as an ordinary object", async () => {
    const handler = () => truncateText("abc", { limit: 2, fullCommand });
    const output = "value: ab\ntruncated: true\ntotalChars: 3\n";
    expect(await run(["list"], handler)).toEqual({ exitCode: 0, output });
    const bin = collapseHomeDirectory(process.argv[1] ?? "");
    expect(await run([], handler)).toEqual({
      exitCode: 0,
      output: encode({ bin, description: "Manage tasks" }) + "\n" + output,
    });
  });
});

describe("listOutput", () => {
  const revealCommand = "tasks list --all";
  const rows = [{ id: 1 }, { id: 2 }];

  it("shows page counts and reveals only a partial list with a command", () => {
    expect(
      renderOutput(listOutput("tasks", rows, { total: 4, revealCommand })),
    ).toBe(
      "count: 2 of 4 total\ntasks[2]{id}:\n  1\n  2\nhelp[1]: Run `tasks list --all` for all 4",
    );
    expect(listOutput("tasks", rows, { total: 2, revealCommand })).toEqual({
      count: "2 of 2 total",
      tasks: rows,
    });
    expect(listOutput("tasks", rows, { total: 4, shown: 3 })).toEqual({
      count: "3 of 4 total",
      tasks: rows,
    });
  });

  it("keeps the list hint first when a projected field is truncated", () => {
    const tasks = projectFields(
      [{ id: 1, body: truncateText("abc", { limit: 2 }) }],
      "body",
      { allowed: ["id", "body"], defaults: ["id"] },
    );
    const output = listOutput("tasks", tasks, { total: 2, revealCommand });
    expect(renderOutput(output)).toBe(
      [
        "count: 1 of 2 total",
        "tasks[1]{id,body}:",
        '  1,"ab... (truncated, 3 chars total)"',
        "help[2]: Run `tasks list --all` for all 2," + genericHint,
      ].join("\n"),
    );
  });

  it("distinguishes a zero total from an empty page", () => {
    expect(
      renderOutput(listOutput("tasks", [], { total: 0, revealCommand })),
    ).toBe("tasks: 0 tasks found");
    expect(
      listOutput("tasks", [], { total: 0, emptyMessage: "No open tasks" }),
    ).toEqual({
      tasks: "No open tasks",
    });
    expect(
      renderOutput(listOutput("tasks", [], { total: 4, revealCommand })),
    ).toBe(
      "count: 0 of 4 total\ntasks[0]:\nhelp[1]: Run `tasks list --all` for all 4",
    );
  });

  it.each(["count", "help"])("rejects the reserved key %s", (key) => {
    expect(() => listOutput(key, [], { total: 0 })).toThrow(RangeError);
  });

  it.each([
    [-1, 0],
    [1.5, 1],
    [2, -1],
    [2, 0.5],
    [2, 3],
  ])("rejects total %s with shown %s", (total, shown) => {
    expect(() => listOutput("tasks", [], { total, shown })).toThrow(RangeError);
  });
});

describe("projectFields", () => {
  const options = { allowed: ["id", "title", "state"], defaults: ["id"] };
  const rows = [
    Object.freeze({ title: "Fix", id: 1, state: "open" }),
    { id: 2, state: undefined },
  ];

  it("keeps defaults first, normalizes requests and fills gaps with null", () => {
    const tasks = projectFields(rows, " state, id, , title, state ", options);
    expect(renderOutput({ tasks })).toBe(
      "tasks[2]{id,state,title}:\n  1,open,Fix\n  2,null,null",
    );
    expect(
      projectFields(rows, [" state", "", "title", "state"], options),
    ).toEqual(tasks);
    expect(projectFields(rows, undefined, options)).toEqual([
      { id: 1 },
      { id: 2 },
    ]);
    expect(rows[1]).toStrictEqual({ id: 2, state: undefined });
  });

  it("reads only own fields and safely creates special keys", () => {
    const allowed = ["__proto__", "constructor"];
    const row = { ["__proto__"]: "own", constructor: false };
    const result = projectFields([row, {}], allowed, { allowed, defaults: [] });
    expect(result).toStrictEqual([
      row,
      { ["__proto__"]: null, constructor: null },
    ]);
    expect(Object.getPrototypeOf(result[0])).toBe(Object.prototype);
  });

  it("rejects a default outside the allowed fields", () => {
    expect(() =>
      projectFields([], undefined, { allowed: [], defaults: ["id"] }),
    ).toThrow(RangeError);
  });

  it("reports every unknown name once and exits with code 2", async () => {
    const handler = () => ({
      tasks: projectFields([], "bad, id, wrong, bad", options),
    });
    expect(handler).toThrow(AxiError);
    expect(await run(["list"], handler)).toEqual({
      exitCode: 2,
      output:
        'error: "Unknown fields: bad, wrong"\ncode: VALIDATION_ERROR\nhelp[1]: "Allowed fields: id, title, state"\n',
    });
  });
});
