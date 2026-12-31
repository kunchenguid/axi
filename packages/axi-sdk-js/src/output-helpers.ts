import { AxiError } from "./errors.js";
import type { AxiStructuredOutput } from "./output.js";

type Preview = { value: string; truncated: boolean; totalChars: number };

// Keep rendering metadata out of the public result and its serialized copies.
let previews: WeakSet<object> | undefined;
const fullCommands = new WeakMap<object, string>();

export function truncateText(
  text: string,
  { limit = 1000, fullCommand }: { limit?: number; fullCommand?: string } = {},
): Preview {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new RangeError("limit must be a positive integer");
  }

  let totalChars = 0;
  let end = 0;
  for (const char of text) {
    if (totalChars < limit) end += char.length;
    totalChars++;
  }

  const result = {
    value: text.slice(0, end),
    truncated: totalChars > limit,
    totalChars,
  };
  previews ??= new WeakSet();
  previews.add(result);
  if (fullCommand) fullCommands.set(result, fullCommand);
  return result;
}

export function prepareOutput(
  output: AxiStructuredOutput,
): AxiStructuredOutput {
  if (!previews) return output;

  const commands = new Set<string | undefined>();

  function visit(value: unknown): unknown {
    if (value === null || typeof value !== "object") return value;
    if (previews?.has(value)) {
      const preview = value as Preview;
      if (!preview.truncated) return preview.value;
      commands.add(fullCommands.get(value));
      return `${preview.value}... (truncated, ${preview.totalChars} chars total)`;
    }
    return visitChildren(value);
  }

  function visitChildren(value: object): object {
    const proto = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) {
      return value;
    }

    if (
      typeof Object.getOwnPropertyDescriptor(value, "toJSON")?.value ===
      "function"
    ) {
      return value;
    }

    // Copy only paths to previews. Leave getters for the encoder to read.
    let copy: object | undefined;
    for (const key of Object.keys(value)) {
      const child = Object.getOwnPropertyDescriptor(value, key)?.value;
      if (child === null || typeof child !== "object") continue;
      const rendered = visit(child);
      if (rendered !== child) {
        copy ??= Array.isArray(value) ? value.slice() : { ...value };
        Reflect.set(copy, key, rendered);
      }
    }
    return copy ?? value;
  }

  const rendered = visitChildren(output) as AxiStructuredOutput;
  if (commands.size === 0) return rendered;

  const [command] = commands;
  const hint =
    commands.size === 1 && command
      ? `Run \`${command}\` to see complete text`
      : "Run the same command with `--full` to see complete text";
  const help = rendered.help ?? [];
  const entries = Array.isArray(help) ? help : [help];
  rendered.help = entries.includes(hint) ? entries : [...entries, hint];
  return rendered;
}

export function listOutput(
  key: string,
  rows: readonly unknown[],
  {
    total,
    shown = rows.length,
    revealCommand,
    emptyMessage,
  }: {
    total: number;
    shown?: number;
    revealCommand?: string;
    emptyMessage?: string;
  },
): AxiStructuredOutput {
  if (key === "count" || key === "help") {
    throw new RangeError(`Reserved list key: ${key}`);
  }
  if (
    !Number.isInteger(total) ||
    !Number.isInteger(shown) ||
    shown < 0 ||
    shown > total
  ) {
    throw new RangeError("Expected integer counts with 0 <= shown <= total");
  }
  if (total === 0) return { [key]: emptyMessage ?? `0 ${key} found` };

  const output: AxiStructuredOutput = {
    count: `${shown} of ${total} total`,
    [key]: rows,
  };
  if (shown < total && revealCommand) {
    output.help = [`Run \`${revealCommand}\` for all ${total}`];
  }
  return output;
}

export function projectFields(
  rows: readonly object[],
  requested: string | readonly string[] | undefined,
  {
    allowed,
    defaults,
  }: { allowed: readonly string[]; defaults: readonly string[] },
): AxiStructuredOutput[] {
  const valid = new Set(allowed);
  for (const field of defaults) {
    if (!valid.has(field)) {
      throw new RangeError(`Invalid default field: ${field}`);
    }
  }

  const fields = new Set(defaults);
  const names =
    typeof requested === "string" ? requested.split(",") : (requested ?? []);
  for (const name of names) {
    const field = name.trim();
    if (field) fields.add(field);
  }
  const keys = [...fields];
  const unknown = keys.filter((key) => !valid.has(key));
  if (unknown.length) {
    throw new AxiError(
      `Unknown fields: ${unknown.join(", ")}`,
      "VALIDATION_ERROR",
      [`Allowed fields: ${allowed.join(", ")}`],
    );
  }

  return rows.map((row) =>
    Object.fromEntries(
      keys.map((key) => [
        key,
        Object.hasOwn(row, key) ? (Reflect.get(row, key) ?? null) : null,
      ]),
    ),
  );
}
