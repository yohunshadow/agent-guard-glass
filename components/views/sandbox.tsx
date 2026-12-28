"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Glass } from "@/components/glass";
import { useGuard } from "@/components/guard-store";
import { describeTool } from "@/lib/catalog";
import type { SandboxNode } from "@/lib/types";

export function SandboxView() {
  const { sandboxNodes, strictSandbox, setStrictSandbox } = useGuard();
  const [selectedId, setSelectedId] = useState(sandboxNodes[0]?.id ?? "");

  const nodes = useMemo(
    () =>
      sandboxNodes.map((node) => ({
        ...node,
        state: strictSandbox ? node.strictState : node.defaultState,
      })),
    [sandboxNodes, strictSandbox],
  );

  const selected = nodes.find((node) => node.id === selectedId) ?? nodes[0];
  const confined = nodes.filter((node) => node.state === "confined");
  const exposed = nodes.filter((node) => node.state === "exposed");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="display text-3xl tracking-tight text-ice">Sandbox boundary</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
            Permission policy decides whether a tool may run. The sandbox decides what an
            approved process can still touch. Strict mode updates every node live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStrictSandbox(!strictSandbox)}
          className={`border px-4 py-2 text-sm transition ${
            strictSandbox
              ? "border-[#3b82f6]/50 text-cobalt-soft"
              : "border-[rgba(218,232,248,0.14)] text-ice hover:border-[#60a5fa]/50"
          }`}
        >
          Strict sandbox mode · {strictSandbox ? "On" : "Off"}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Territory
          title="Confined"
          caption="Resources the session is allowed to use."
          tone="cobalt"
          nodes={confined}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />
        <Territory
          title="Exposed"
          caption="Surfaces that remain reachable without an OS boundary."
          tone="vermilion"
          nodes={exposed}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />
      </div>

      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div
            key={`${selected.id}-${selected.state}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
          >
            <NodeInspector node={selected} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Territory({
  title,
  caption,
  tone,
  nodes,
  selectedId,
  onSelect,
}: {
  title: string;
  caption: string;
  tone: "cobalt" | "vermilion";
  nodes: (SandboxNode & { state: "confined" | "exposed" })[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <Glass className="min-h-[280px] p-5">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h3 className="display text-xl text-ice">{title}</h3>
          <p className="mt-1 text-sm text-slate">{caption}</p>
        </div>
        <span className={`mono text-xs ${tone === "cobalt" ? "text-cobalt-soft" : "text-vermilion"}`}>
          {nodes.length}
        </span>
      </div>
      <div className="mt-5 grid gap-3">
        {nodes.map((node) => {
          const active = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelect(node.id)}
              className={`border px-4 py-3 text-left transition ${
                active
                  ? "border-[#60a5fa]/45 bg-white/[0.04]"
                  : "border-[rgba(218,232,248,0.09)] hover:border-[rgba(218,232,248,0.2)]"
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm text-ice">{node.label}</p>
                <p className="mono text-[11px] text-slate">{node.path}</p>
              </div>
              <p className="mt-1 text-sm text-slate">{node.summary}</p>
            </button>
          );
        })}
        {nodes.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate">No surfaces in this territory.</p>
        ) : null}
      </div>
    </Glass>
  );
}

function NodeInspector({ node }: { node: SandboxNode & { state: "confined" | "exposed" } }) {
  return (
    <Glass className="p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate">Enforcement</p>
          <h3 className="display mt-2 text-2xl text-ice">{node.label}</h3>
        </div>
        <p className={`text-sm ${node.state === "confined" ? "text-cobalt-soft" : "text-vermilion"}`}>
          {node.state}
        </p>
      </div>
      <p className="mono mt-2 text-xs text-slate">{node.path}</p>
      <ul className="mt-4 space-y-2 text-sm leading-6 text-slate">
        {node.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <div className="mt-5">
        <p className="text-xs uppercase tracking-[0.16em] text-slate">Linked tools</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {node.linkedTools.map((id) => (
            <span
              key={id}
              className="mono border border-[rgba(218,232,248,0.09)] px-2 py-1 text-[11px] text-ice/80"
            >
              {describeTool(id).label}
            </span>
          ))}
        </div>
      </div>
    </Glass>
  );
}
