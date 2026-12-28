import { dump, load } from "js-yaml";
import type {
  PermissionBucket,
  PermissionDocument,
  PermissionLevel,
} from "./types";

const LEVELS: PermissionLevel[] = ["always_allow", "ask_before", "never_allow"];

export function emptyBucket(): PermissionBucket {
  return { always_allow: [], ask_before: [], never_allow: [] };
}

export function emptyDocument(): PermissionDocument {
  return { user: emptyBucket(), smart_approve: emptyBucket() };
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBucket(value: unknown): PermissionBucket {
  if (!value || typeof value !== "object") return emptyBucket();
  const record = value as Record<string, unknown>;
  return {
    always_allow: asStringList(record.always_allow),
    ask_before: asStringList(record.ask_before),
    never_allow: asStringList(record.never_allow),
  };
}

function looksLikeBucket(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return LEVELS.some((level) => Array.isArray(record[level]));
}

export function parsePermissionYaml(source: string): PermissionDocument {
  const trimmed = source.trim();
  if (!trimmed) {
    throw new Error("The permission file is empty.");
  }

  let parsed: unknown;
  try {
    parsed = load(trimmed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown YAML error";
    throw new Error(`Could not parse permission.yaml: ${message}`);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("permission.yaml must be a YAML mapping.");
  }

  const record = parsed as Record<string, unknown>;

  if (looksLikeBucket(record) && !record.user && !record.smart_approve) {
    return {
      user: parseBucket(record),
      smart_approve: emptyBucket(),
    };
  }

  return {
    user: parseBucket(record.user),
    smart_approve: parseBucket(record.smart_approve),
  };
}

export function serializePermissionYaml(document: PermissionDocument): string {
  const payload = {
    user: {
      always_allow: uniqueSorted(document.user.always_allow),
      ask_before: uniqueSorted(document.user.ask_before),
      never_allow: uniqueSorted(document.user.never_allow),
    },
    smart_approve: {
      always_allow: uniqueSorted(document.smart_approve.always_allow),
      ask_before: uniqueSorted(document.smart_approve.ask_before),
      never_allow: uniqueSorted(document.smart_approve.never_allow),
    },
  };

  return dump(payload, {
    indent: 2,
    lineWidth: 88,
    noRefs: true,
    sortKeys: false,
  });
}

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

export function effectiveLevel(
  bucket: PermissionBucket,
  toolId: string,
): PermissionLevel | "unset" {
  if (bucket.never_allow.includes(toolId)) return "never_allow";
  if (bucket.always_allow.includes(toolId)) return "always_allow";
  if (bucket.ask_before.includes(toolId)) return "ask_before";
  return "unset";
}

export function setUserLevel(
  document: PermissionDocument,
  toolId: string,
  level: PermissionLevel,
): PermissionDocument {
  const user = {
    always_allow: document.user.always_allow.filter((id) => id !== toolId),
    ask_before: document.user.ask_before.filter((id) => id !== toolId),
    never_allow: document.user.never_allow.filter((id) => id !== toolId),
  };
  user[level] = [...user[level], toolId];
  return { ...document, user };
}

export function restoreUserLevel(
  document: PermissionDocument,
  baseline: PermissionDocument,
  toolId: string,
): PermissionDocument {
  const previous = effectiveLevel(baseline.user, toolId);
  if (previous === "unset") {
    return {
      ...document,
      user: {
        always_allow: document.user.always_allow.filter((id) => id !== toolId),
        ask_before: document.user.ask_before.filter((id) => id !== toolId),
        never_allow: document.user.never_allow.filter((id) => id !== toolId),
      },
    };
  }
  return setUserLevel(document, toolId, previous);
}

export function collectToolIds(document: PermissionDocument): string[] {
  const ids = new Set<string>();
  for (const bucket of [document.user, document.smart_approve]) {
    for (const level of LEVELS) {
      for (const id of bucket[level]) ids.add(id);
    }
  }
  return [...ids];
}

export function levelLabel(level: PermissionLevel | "unset"): string {
  switch (level) {
    case "always_allow":
      return "Allow";
    case "ask_before":
      return "Ask";
    case "never_allow":
      return "Deny";
    default:
      return "Unset";
  }
}

export function yamlLevelName(level: PermissionLevel | "unset"): string {
  return level;
}

export function cloneDocument(document: PermissionDocument): PermissionDocument {
  return {
    user: {
      always_allow: [...document.user.always_allow],
      ask_before: [...document.user.ask_before],
      never_allow: [...document.user.never_allow],
    },
    smart_approve: {
      always_allow: [...document.smart_approve.always_allow],
      ask_before: [...document.smart_approve.ask_before],
      never_allow: [...document.smart_approve.never_allow],
    },
  };
}
