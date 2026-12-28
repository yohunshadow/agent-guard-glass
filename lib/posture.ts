import { describeTool, HIGH_RISK_TOOLS } from "./catalog";
import { collectToolIds, effectiveLevel } from "./permission";
import type { PermissionDocument } from "./types";

export type Posture = {
  score: number;
  label: "Confined" | "Review" | "Exposed";
  allowed: number;
  asked: number;
  denied: number;
  unset: number;
  unrestrictedHighRisk: number;
};

export function measurePosture(document: PermissionDocument): Posture {
  const ids = new Set([
    ...collectToolIds(document),
    ...HIGH_RISK_TOOLS,
  ]);

  let allowed = 0;
  let asked = 0;
  let denied = 0;
  let unset = 0;
  let unrestrictedHighRisk = 0;
  let riskPoints = 0;
  let maxPoints = 0;

  for (const id of ids) {
    const tool = describeTool(id);
    const weight =
      tool.risk === "critical" ? 4 : tool.risk === "high" ? 3 : tool.risk === "medium" ? 2 : 1;
    maxPoints += weight * 2;
    const level = effectiveLevel(document.user, id);
    if (level === "always_allow") {
      allowed += 1;
      riskPoints += weight * 2;
      if (HIGH_RISK_TOOLS.has(id) || tool.risk === "critical" || tool.risk === "high") {
        unrestrictedHighRisk += 1;
      }
    } else if (level === "ask_before" || level === "unset") {
      if (level === "ask_before") asked += 1;
      else unset += 1;
      riskPoints += weight;
    } else {
      denied += 1;
    }
  }

  const score = maxPoints === 0 ? 0 : Math.round((riskPoints / maxPoints) * 100);
  const label = score >= 62 || unrestrictedHighRisk >= 3 ? "Exposed" : score >= 38 ? "Review" : "Confined";

  return { score, label, allowed, asked, denied, unset, unrestrictedHighRisk };
}
