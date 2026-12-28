export type PermissionLevel = "always_allow" | "ask_before" | "never_allow";

export type PermissionBucket = {
  always_allow: string[];
  ask_before: string[];
  never_allow: string[];
};

export type PermissionDocument = {
  user: PermissionBucket;
  smart_approve: PermissionBucket;
};

export type ActionGroupId =
  | "filesystem"
  | "shell"
  | "network"
  | "external"
  | "secrets"
  | "unmapped";

export type ToolRisk = "low" | "medium" | "high" | "critical";

export type CatalogTool = {
  id: string;
  label: string;
  group: ActionGroupId;
  extension: string;
  summary: string;
  risk: ToolRisk;
  searchTerms: string[];
};

export type EscalationKind =
  | "never_to_ask"
  | "ask_to_allow"
  | "never_to_allow"
  | "dropped_deny"
  | "new_unrestricted";

export type Escalation = {
  toolId: string;
  label: string;
  group: ActionGroupId;
  from: PermissionLevel | "unset";
  to: PermissionLevel | "unset";
  kind: EscalationKind;
  severity: "critical" | "high" | "medium";
  reason: string;
};

export type EventType = "prompt_injection" | "failed_tool" | "secret_leak";

export type EventSeverity = "critical" | "high" | "medium" | "low";

export type UserDecision = "allow_once" | "always_allow" | "denied";

export type SecurityEvent = {
  id: string;
  sessionId: string;
  sessionLabel: string;
  timestamp: string;
  type: EventType;
  severity: EventSeverity;
  tool: string;
  title: string;
  summary: string;
  decision?: UserDecision;
  findingId?: string;
  errorCategory?: string;
  latencyMs?: number;
  redactedPreview?: string;
  remediation: string;
  raw: Record<string, unknown>;
};

export type SandboxState = "confined" | "exposed";

export type SandboxNode = {
  id: string;
  label: string;
  path: string;
  territory: "confined" | "exposed";
  defaultState: SandboxState;
  strictState: SandboxState;
  summary: string;
  rules: string[];
  linkedTools: string[];
};

export type ViewId = "matrix" | "diff" | "timeline" | "sandbox";

export type WorkspaceSource = "demo" | "local";
