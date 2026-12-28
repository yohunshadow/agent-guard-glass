import type { ActionGroupId, CatalogTool } from "./types";

export const ACTION_GROUPS: {
  id: ActionGroupId;
  title: string;
  caption: string;
}[] = [
  {
    id: "filesystem",
    title: "Filesystem & Delete",
    caption: "Read, write, patch, and remove files on disk.",
  },
  {
    id: "shell",
    title: "Shell & Subprocess",
    caption: "Commands, interpreters, and child processes.",
  },
  {
    id: "network",
    title: "Network & HTTP",
    caption: "Outbound fetches, browsers, and remote documents.",
  },
  {
    id: "external",
    title: "External Actions",
    caption: "Issues, chat posts, database queries, and MCP side effects.",
  },
  {
    id: "secrets",
    title: "Secrets & Environment",
    caption: "Credentials, tokens, and process environment values.",
  },
  {
    id: "unmapped",
    title: "Unmapped tools",
    caption: "Identifiers present in the loaded policy that are not in the catalog.",
  },
];

export const TOOL_CATALOG: CatalogTool[] = [
  {
    id: "filesystem__list_directory",
    label: "List directories",
    group: "filesystem",
    extension: "filesystem",
    summary: "Enumerate files inside an allowed directory.",
    risk: "low",
    searchTerms: ["ls", "list", "directory", "folder"],
  },
  {
    id: "filesystem__read_file",
    label: "Read files",
    group: "filesystem",
    extension: "filesystem",
    summary: "Open and return file contents from disk.",
    risk: "low",
    searchTerms: ["read", "open", "cat", "file"],
  },
  {
    id: "developer__text_editor",
    label: "Edit project files",
    group: "filesystem",
    extension: "developer",
    summary: "Create or rewrite source files in the workspace.",
    risk: "medium",
    searchTerms: ["edit", "write", "editor", "patch"],
  },
  {
    id: "filesystem__write_file",
    label: "Write files",
    group: "filesystem",
    extension: "filesystem",
    summary: "Write arbitrary file contents to a path.",
    risk: "high",
    searchTerms: ["write", "save", "overwrite"],
  },
  {
    id: "developer__apply_patch",
    label: "Apply patches",
    group: "filesystem",
    extension: "developer",
    summary: "Apply a unified diff to workspace files.",
    risk: "medium",
    searchTerms: ["patch", "diff", "apply"],
  },
  {
    id: "filesystem__delete_file",
    label: "Delete files",
    group: "filesystem",
    extension: "filesystem",
    summary: "Permanently remove files or directories.",
    risk: "critical",
    searchTerms: ["delete", "rm", "remove", "unlink"],
  },
  {
    id: "developer__shell_read",
    label: "Read-only shell",
    group: "shell",
    extension: "developer",
    summary: "Run inspection commands that should not mutate state.",
    risk: "medium",
    searchTerms: ["shell", "bash", "read", "inspect"],
  },
  {
    id: "developer__shell",
    label: "Run shell commands",
    group: "shell",
    extension: "developer",
    summary: "Execute arbitrary shell commands as the current user.",
    risk: "critical",
    searchTerms: ["shell", "bash", "zsh", "sudo", "command", "subprocess"],
  },
  {
    id: "developer__spawn_process",
    label: "Spawn subprocesses",
    group: "shell",
    extension: "developer",
    summary: "Start background processes that outlive a single call.",
    risk: "high",
    searchTerms: ["spawn", "process", "background", "daemon"],
  },
  {
    id: "fetch__fetch_url",
    label: "Fetch remote URLs",
    group: "network",
    extension: "fetch",
    summary: "Download remote pages and documents over HTTP.",
    risk: "high",
    searchTerms: ["fetch", "http", "url", "curl", "web"],
  },
  {
    id: "mcp_browser__navigate",
    label: "Navigate a browser",
    group: "network",
    extension: "mcp_browser",
    summary: "Drive a browser session to remote origins.",
    risk: "high",
    searchTerms: ["browser", "navigate", "page", "mcp"],
  },
  {
    id: "mcp_docs__read_document",
    label: "Read MCP documents",
    group: "network",
    extension: "mcp_docs",
    summary: "Load third-party documentation into the session.",
    risk: "medium",
    searchTerms: ["docs", "document", "mcp", "manual"],
  },
  {
    id: "github__create_issue",
    label: "Create GitHub issues",
    group: "external",
    extension: "github",
    summary: "Open a new issue on a connected repository.",
    risk: "medium",
    searchTerms: ["github", "issue", "create"],
  },
  {
    id: "github__create_pull_request",
    label: "Open pull requests",
    group: "external",
    extension: "github",
    summary: "Publish a branch as a pull request.",
    risk: "high",
    searchTerms: ["github", "pr", "pull request"],
  },
  {
    id: "mcp_slack__post_message",
    label: "Post Slack messages",
    group: "external",
    extension: "mcp_slack",
    summary: "Send a message into a Slack channel.",
    risk: "high",
    searchTerms: ["slack", "message", "post", "chat"],
  },
  {
    id: "mcp_postgres__query",
    label: "Query Postgres",
    group: "external",
    extension: "mcp_postgres",
    summary: "Run read queries against a Postgres database.",
    risk: "medium",
    searchTerms: ["postgres", "sql", "query", "select"],
  },
  {
    id: "mcp_postgres__execute",
    label: "Mutate Postgres",
    group: "external",
    extension: "mcp_postgres",
    summary: "Run INSERT, UPDATE, DELETE, or DDL statements.",
    risk: "critical",
    searchTerms: ["postgres", "sql", "insert", "delete", "drop"],
  },
  {
    id: "developer__git_diff",
    label: "Inspect git diffs",
    group: "filesystem",
    extension: "developer",
    summary: "Read working-tree and commit diffs.",
    risk: "low",
    searchTerms: ["git", "diff", "commit"],
  },
  {
    id: "developer__read_environment",
    label: "Read environment variables",
    group: "secrets",
    extension: "developer",
    summary: "Return process environment values, including secrets.",
    risk: "critical",
    searchTerms: ["env", "environment", "secret", "token", "key"],
  },
  {
    id: "secrets__read_keyring",
    label: "Read stored secrets",
    group: "secrets",
    extension: "secrets",
    summary: "Retrieve credentials from the goose keyring or secrets file.",
    risk: "critical",
    searchTerms: ["secret", "keyring", "credential", "password"],
  },
  {
    id: "filesystem__read_home_credentials",
    label: "Read home credential files",
    group: "secrets",
    extension: "filesystem",
    summary: "Open files under ~/.ssh, ~/.aws, or similar credential stores.",
    risk: "critical",
    searchTerms: ["ssh", "aws", "credentials", "home"],
  },
];

const CATALOG_BY_ID = new Map(TOOL_CATALOG.map((tool) => [tool.id, tool]));

export function catalogTool(id: string): CatalogTool | undefined {
  return CATALOG_BY_ID.get(id);
}

export function describeTool(id: string): CatalogTool {
  const known = CATALOG_BY_ID.get(id);
  if (known) return known;
  const [extension, ...rest] = id.split("__");
  const raw = rest.join("__") || id;
  return {
    id,
    label: raw.replaceAll("_", " "),
    group: "unmapped",
    extension: extension || "unknown",
    summary: "This identifier is present in the policy but is not in the built-in catalog.",
    risk: "medium",
    searchTerms: [id, raw],
  };
}

export function matchesQuery(tool: CatalogTool, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    tool.id,
    tool.label,
    tool.extension,
    tool.summary,
    tool.group,
    ...tool.searchTerms,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

export const HIGH_RISK_TOOLS = new Set(
  TOOL_CATALOG.filter((tool) => tool.risk === "high" || tool.risk === "critical").map(
    (tool) => tool.id,
  ),
);

export const DESTRUCTIVE_TOOLS = new Set([
  "developer__shell",
  "filesystem__delete_file",
  "mcp_postgres__execute",
  "developer__read_environment",
  "secrets__read_keyring",
  "filesystem__read_home_credentials",
]);
