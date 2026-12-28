"use client";

import { motion } from "framer-motion";
import { Glass } from "@/components/glass";
import { useGuard } from "@/components/guard-store";
import { detectTightenings } from "@/lib/diff";
import { yamlLevelName } from "@/lib/permission";
import { describeTool } from "@/lib/catalog";

export function DiffView() {
  const {
    baseline,
    current,
    escalations,
    revertEscalation,
    revertAllEscalations,
  } = useGuard();
  const tightenings = detectTightenings(baseline, current);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="display text-3xl tracking-tight text-ice">Silent-loosening diff</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
            Compares the baseline policy with the live matrix, including edits made in this
            session. Escalations follow goose precedence:{" "}
            <span className="mono">never_allow</span> wins, then{" "}
            <span className="mono">always_allow</span>, then{" "}
            <span className="mono">ask_before</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={revertAllEscalations}
          disabled={escalations.length === 0}
          className="border border-[rgba(239,68,68,0.35)] px-4 py-2 text-sm text-vermilion transition enabled:hover:bg-[rgba(239,68,68,0.08)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Revert all escalations
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Metric label="Escalations" value={escalations.length} tone="vermilion" />
        <Metric label="Tightenings" value={tightenings.length} tone="cobalt" />
        <Metric
          label="Critical"
          value={escalations.filter((item) => item.severity === "critical").length}
          tone="amber"
        />
      </div>

      {escalations.length === 0 ? (
        <Glass className="px-5 py-10 text-center">
          <p className="display text-xl text-ice">No silent loosening detected</p>
          <p className="mt-2 text-sm text-slate">
            The live policy is equal to or stricter than the baseline.
          </p>
        </Glass>
      ) : (
        <div className="space-y-3">
          {escalations.map((item, index) => (
            <motion.div
              key={item.toolId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, type: "spring", stiffness: 220, damping: 24 }}
            >
              <Glass className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`mono text-[11px] uppercase tracking-[0.16em] ${
                        item.severity === "critical"
                          ? "text-vermilion"
                          : item.severity === "high"
                            ? "text-amber"
                            : "text-cobalt-soft"
                      }`}
                    >
                      {item.severity}
                    </span>
                    <h3 className="text-[15px] text-ice">{item.label}</h3>
                    <span className="mono text-[11px] text-slate">{item.toolId}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate">{item.reason}</p>
                  <p className="mono mt-3 text-xs text-ice/80">
                    {yamlLevelName(item.from)} → {yamlLevelName(item.to)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => revertEscalation(item.toolId)}
                  className="border border-[rgba(218,232,248,0.14)] px-3 py-2 text-sm text-ice transition hover:border-[#60a5fa]/50"
                >
                  Revert escalation
                </button>
              </Glass>
            </motion.div>
          ))}
        </div>
      )}

      {tightenings.length > 0 ? (
        <Glass className="px-5 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate">Tightenings</p>
          <ul className="mt-3 space-y-2">
            {tightenings.map((item) => (
              <li key={item.toolId} className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="text-ice">{describeTool(item.toolId).label}</span>
                <span className="mono text-xs text-slate">
                  {item.from} → {item.to}
                </span>
              </li>
            ))}
          </ul>
        </Glass>
      ) : null}
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "vermilion" | "cobalt" | "amber";
}) {
  const color =
    tone === "vermilion" ? "text-vermilion" : tone === "amber" ? "text-amber" : "text-cobalt-soft";
  return (
    <Glass className="px-5 py-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate">{label}</p>
      <p className={`display mt-2 text-3xl ${color}`}>{value}</p>
    </Glass>
  );
}
