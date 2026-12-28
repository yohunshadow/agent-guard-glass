import type { EventSeverity, EventType, SecurityEvent, UserDecision } from "./types";

const TYPES: EventType[] = ["prompt_injection", "failed_tool", "secret_leak"];
const SEVERITIES: EventSeverity[] = ["critical", "high", "medium", "low"];
const DECISIONS: UserDecision[] = ["allow_once", "always_allow", "denied"];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeEvent(value: unknown, index: number): SecurityEvent {
  const record = asRecord(value);
  if (!record) {
    throw new Error(`Event ${index + 1} is not an object.`);
  }

  const type = TYPES.includes(record.type as EventType)
    ? (record.type as EventType)
    : "failed_tool";
  const severity = SEVERITIES.includes(record.severity as EventSeverity)
    ? (record.severity as EventSeverity)
    : "medium";
  const decision = DECISIONS.includes(record.decision as UserDecision)
    ? (record.decision as UserDecision)
    : undefined;

  return {
    id: asString(record.id, `imported-${index + 1}`),
    sessionId: asString(record.sessionId ?? record.session_id, "imported"),
    sessionLabel: asString(record.sessionLabel ?? record.session_label, "Imported session"),
    timestamp: asString(record.timestamp, new Date().toISOString()),
    type,
    severity,
    tool: asString(record.tool, "unknown"),
    title: asString(record.title, "Imported security event"),
    summary: asString(record.summary ?? record.error, "No summary was provided."),
    decision,
    findingId: asString(record.findingId ?? record.finding_id) || undefined,
    errorCategory: asString(record.errorCategory ?? record.error_category ?? record.kind) || undefined,
    latencyMs:
      typeof record.latencyMs === "number"
        ? record.latencyMs
        : typeof record.latency_ms === "number"
          ? record.latency_ms
          : undefined,
    redactedPreview: asString(record.redactedPreview ?? record.redacted_preview) || undefined,
    remediation: asString(
      record.remediation,
      "Review the raw event and confirm the related permission or sandbox rule.",
    ),
    raw: asRecord(record.raw) ?? record,
  };
}

export function parseSessionLog(source: string): SecurityEvent[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error("Session log must be valid JSON.");
  }

  if (Array.isArray(parsed)) {
    return parsed.map(normalizeEvent);
  }

  const record = asRecord(parsed);
  if (!record) {
    throw new Error("Session log must be an array or an object.");
  }

  if (Array.isArray(record.events)) {
    return record.events.map(normalizeEvent);
  }

  if (Array.isArray(record.sessions)) {
    const events: SecurityEvent[] = [];
    record.sessions.forEach((session, sessionIndex) => {
      const sessionRecord = asRecord(session);
      if (!sessionRecord || !Array.isArray(sessionRecord.events)) return;
      sessionRecord.events.forEach((event, eventIndex) => {
        const normalized = normalizeEvent(event, events.length + eventIndex);
        events.push({
          ...normalized,
          sessionId: asString(sessionRecord.id, normalized.sessionId),
          sessionLabel: asString(
            sessionRecord.label ?? sessionRecord.name,
            normalized.sessionLabel,
          ),
        });
      });
      void sessionIndex;
    });
    return events;
  }

  throw new Error("Session log needs an events array or a sessions array.");
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}
