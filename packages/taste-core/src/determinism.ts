function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }

  return value;
}

export function stableStringify(value: unknown): string {
  return JSON.stringify(canonicalize(value));
}

export function deterministicHash(value: unknown): string {
  const input = typeof value === "string" ? value : stableStringify(value);
  let hash = 0x811c9dc5;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function deterministicId(prefix: string, value: unknown): string {
  return `${prefix}_${deterministicHash(value)}`;
}

export function chooseDeterministically<T>(values: readonly T[], seed: string, salt = ""): T {
  if (values.length === 0) {
    throw new Error("Cannot choose from an empty collection");
  }

  const index = Number.parseInt(deterministicHash(`${seed}:${salt}`), 16) % values.length;
  return values[index] as T;
}
