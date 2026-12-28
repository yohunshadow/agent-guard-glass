"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Glass } from "@/components/glass";
import { useGuard } from "@/components/guard-store";
import { ACTION_GROUPS, describeTool, matchesQuery } from "@/lib/catalog";
import { collectToolIds, effectiveLevel } from "@/lib/permission";
import type { PermissionLevel } from "@/lib/types";

const LEVELS: { id: PermissionLevel; label: string }[] = [
  { id: "always_allow", label: "Allow" },
  { id: "ask_before", label: "Ask" },
  { id: "never_allow", label: "Deny" },
];

export function MatrixView() {
  const { current, posture, setToolLevel, copyYaml, downloadYaml } = useGuard();
  const [query, setQuery] = useState("");

  const tools = useMemo(() => {
    const ids = new Set(collectToolIds(current));
    const catalogIds = [
      "filesystem__list_directory",
      "filesystem__read_file",
      "developer__text_editor",
      "filesystem__write_file",
      "developer__apply_patch",
      "filesystem__delete_file",
      "developer__git_diff",
      "developer__shell_read",
      "developer__shell",
      "developer__spawn_process",
      "fetch__fetch_url",
      "mcp_browser__navigate",
      "mcp_docs__read_document",
      "github__create_issue",
      "github__create_pull_request",
      "mcp_slack__post_message",
      "mcp_postgres__query",
      "mcp_postgres__execute",
      "developer__read_environment",
      "secrets__read_keyring",
      "filesystem__read_home_credentials",
    ];
    for (const id of catalogIds) ids.add(id);
    return [...ids].map(describeTool).filter((tool) => matchesQuery(tool, query));
  }, [current, query]);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="display text-3xl tracking-tight text-ice">Permission matrix</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
              Human-readable actions mapped from goose tool identifiers. Each rule writes
              back to <span className="mono text-ice/80">permission.yaml</span> using the
              same <span className="mono">never_allow</span> precedence goose applies.
            </p>
          </div>
          <label className="block w-full sm:w-72">
            <span className="sr-only">Search tools</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search bash, rm, create issue…"
              className="w-full border border-[rgba(218,232,248,0.09)] bg-[#0e131b]/80 px-3 py-2 text-sm text-ice outline-none placeholder:text-slate/70 focus:border-[#60a5fa]/50"
            />
          </label>
        </div>

        {ACTION_GROUPS.map((group) => {
          const rows = tools.filter((tool) => tool.group === group.id);
          if (rows.length === 0) return null;
          return (
            <Glass key={group.id} className="overflow-hidden">
              <div className="flex items-baseline justify-between gap-4 border-b border-[rgba(218,232,248,0.09)] px-5 py-4">
                <div>
                  <h3 className="display text-lg text-ice">{group.title}</h3>
                  <p className="mt-1 text-sm text-slate">{group.caption}</p>
                </div>
                <span className="mono text-xs text-slate">{rows.length}</span>
              </div>
              <ul>
                {rows.map((tool) => {
                  const level = effectiveLevel(current.user, tool.id);
                  return (
                    <li
                      key={tool.id}
                      className="grid gap-3 border-b border-[rgba(218,232,248,0.06)] px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <p className="text-[15px] text-ice">{tool.label}</p>
                          <p className="mono text-[11px] text-slate">{tool.id}</p>
                        </div>
                        <p className="mt-1 text-sm text-slate">{tool.summary}</p>
                      </div>
                      <Segmented
                        value={level === "unset" ? "ask_before" : level}
                        unset={level === "unset"}
                        toolId={tool.id}
                        onChange={(next) => setToolLevel(tool.id, next)}
                      />
                    </li>
                  );
                })}
              </ul>
            </Glass>
          );
        })}
      </div>

      <div className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <Glass className="p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate">Risk posture</p>
          <div className="mt-4 flex items-end justify-between">
            <p className="display text-4xl text-ice">{posture.score}</p>
            <p
              className={`text-sm ${
                posture.label === "Exposed"
                  ? "text-vermilion"
                  : posture.label === "Review"
                    ? "text-amber"
                    : "text-cobalt-soft"
              }`}
            >
              {posture.label}
            </p>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden bg-white/5">
            <motion.div
              className="h-full"
              animate={{ width: `${posture.score}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 22 }}
              style={{
                background:
                  posture.label === "Exposed"
                    ? "#ef4444"
                    : posture.label === "Review"
                      ? "#f59e0b"
                      : "#3b82f6",
              }}
            />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Allow" value={posture.allowed} />
            <Stat label="Ask" value={posture.asked} />
            <Stat label="Deny" value={posture.denied} />
            <Stat label="High-risk allow" value={posture.unrestrictedHighRisk} />
          </dl>
        </Glass>

        <Glass className="p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate">Export</p>
          <p className="mt-3 text-sm leading-6 text-slate">
            Serialize the live matrix to a goose-compatible file. Parsing and writing stay
            in this browser.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void copyYaml()}
              className="border border-[rgba(218,232,248,0.14)] px-3 py-2 text-left text-sm text-ice transition hover:border-[#60a5fa]/50"
            >
              Copy permission.yaml
            </button>
            <button
              type="button"
              onClick={downloadYaml}
              className="border border-[rgba(218,232,248,0.14)] px-3 py-2 text-left text-sm text-ice transition hover:border-[#60a5fa]/50"
            >
              Download permission.yaml
            </button>
          </div>
        </Glass>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-slate">{label}</dt>
      <dd className="mono mt-1 text-ice">{value}</dd>
    </div>
  );
}

function Segmented({
  value,
  unset,
  toolId,
  onChange,
}: {
  value: PermissionLevel;
  unset: boolean;
  toolId: string;
  onChange: (level: PermissionLevel) => void;
}) {
  return (
    <div className="relative grid grid-cols-3 border border-[rgba(218,232,248,0.12)]">
      {LEVELS.map((level) => {
        const active = value === level.id && !unset;
        const tone =
          level.id === "always_allow"
            ? "text-cobalt-soft"
            : level.id === "ask_before"
              ? "text-amber"
              : "text-vermilion";
        return (
          <button
            key={level.id}
            type="button"
            onClick={() => onChange(level.id)}
            className={`relative px-3 py-1.5 text-xs tracking-wide ${
              active ? tone : "text-slate hover:text-ice"
            }`}
          >
            {active ? (
              <motion.span
                layoutId={`seg-${toolId}`}
                className="absolute inset-0 bg-white/[0.04]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : null}
            <span className="relative">{level.label}</span>
          </button>
        );
      })}
    </div>
  );
}
