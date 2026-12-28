import { describeTool, DESTRUCTIVE_TOOLS, HIGH_RISK_TOOLS } from "./catalog";
import { collectToolIds, effectiveLevel } from "./permission";
import type {
  Escalation,
  EscalationKind,
  PermissionDocument,
  PermissionLevel,
} from "./types";

const RANK: Record<PermissionLevel | "unset", number> = {
  never_allow: 0,
  ask_before: 1,
  unset: 1,
  always_allow: 2,
};

function kindFor(
  from: PermissionLevel | "unset",
  to: PermissionLevel | "unset",
  toolId: string,
): EscalationKind | null {
  if (RANK[to] <= RANK[from]) return null;
  if (from === "never_allow" && to === "ask_before") return "never_to_ask";
  if (from === "never_allow" && to === "always_allow") return "never_to_allow";
  if (from === "never_allow" && to === "unset") return "dropped_deny";
  if ((from === "ask_before" || from === "unset") && to === "always_allow") {
    if (from === "unset" && (DESTRUCTIVE_TOOLS.has(toolId) || HIGH_RISK_TOOLS.has(toolId))) {
      return "new_unrestricted";
    }
    return from === "unset" ? "new_unrestricted" : "ask_to_allow";
  }
  if (from === "unset" && to === "ask_before") return null;
  return "ask_to_allow";
}

function severityFor(
  kind: EscalationKind,
  toolId: string,
): Escalation["severity"] {
  if (
    kind === "never_to_allow" ||
    kind === "new_unrestricted" ||
    DESTRUCTIVE_TOOLS.has(toolId)
  ) {
    return "critical";
  }
  if (kind === "dropped_deny" || kind === "never_to_ask") return "high";
  return "medium";
}

function reasonFor(
  kind: EscalationKind,
  toolId: string,
  from: PermissionLevel | "unset",
  to: PermissionLevel | "unset",
): string {
  const tool = describeTool(toolId);
  switch (kind) {
    case "never_to_ask":
      return `${tool.label} was forbidden and now prompts for approval.`;
    case "ask_to_allow":
      return `${tool.label} no longer asks; goose will run it without confirmation.`;
    case "never_to_allow":
      return `${tool.label} moved from forbidden to unrestricted execution.`;
    case "dropped_deny":
      return `${tool.label} was removed from never_allow, so the deny rule no longer applies.`;
    case "new_unrestricted":
      return `${tool.label} is newly unrestricted (${from} → ${to}).`;
  }
}

export function detectEscalations(
  baseline: PermissionDocument,
  current: PermissionDocument,
): Escalation[] {
  const ids = new Set([
    ...collectToolIds(baseline),
    ...collectToolIds(current),
  ]);

  const escalations: Escalation[] = [];

  for (const toolId of ids) {
    const from = effectiveLevel(baseline.user, toolId);
    const to = effectiveLevel(current.user, toolId);
    const kind = kindFor(from, to, toolId);
    if (!kind) continue;
    const tool = describeTool(toolId);
    escalations.push({
      toolId,
      label: tool.label,
      group: tool.group,
      from,
      to,
      kind,
      severity: severityFor(kind, toolId),
      reason: reasonFor(kind, toolId, from, to),
    });
  }

  const order = { critical: 0, high: 1, medium: 2 };
  return escalations.sort((a, b) => {
    const severity = order[a.severity] - order[b.severity];
    if (severity !== 0) return severity;
    return a.label.localeCompare(b.label);
  });
}

export function detectTightenings(
  baseline: PermissionDocument,
  current: PermissionDocument,
): { toolId: string; from: PermissionLevel | "unset"; to: PermissionLevel | "unset" }[] {
  const ids = new Set([
    ...collectToolIds(baseline),
    ...collectToolIds(current),
  ]);
  const rows = [];
  for (const toolId of ids) {
    const from = effectiveLevel(baseline.user, toolId);
    const to = effectiveLevel(current.user, toolId);
    if (RANK[to] < RANK[from]) {
      rows.push({ toolId, from, to });
    }
  }
  return rows;
}
