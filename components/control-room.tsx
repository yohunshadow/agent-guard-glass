"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { Glass } from "@/components/glass";
import { useGuard } from "@/components/guard-store";
import { ImportDrawer } from "@/components/import-drawer";
import { DiffView } from "@/components/views/diff";
import { MatrixView } from "@/components/views/matrix";
import { SandboxView } from "@/components/views/sandbox";
import { TimelineView } from "@/components/views/timeline";
import type { ViewId } from "@/lib/types";

const VIEWS: { id: ViewId; label: string; hint: string }[] = [
  { id: "matrix", label: "Matrix", hint: "Permissions" },
  { id: "diff", label: "Diff", hint: "Loosening" },
  { id: "timeline", label: "Timeline", hint: "Events" },
  { id: "sandbox", label: "Sandbox", hint: "Boundary" },
];

export function ControlRoom() {
  const {
    view,
    setView,
    source,
    workspaceName,
    workspacePath,
    configPath,
    posture,
    escalations,
    setImportOpen,
    loadDemo,
    notice,
    clearNotice,
    copyYaml,
    downloadYaml,
  } = useGuard();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      const index = Number(event.key) - 1;
      if (index >= 0 && index < VIEWS.length) setView(VIEWS[index].id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setView]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(clearNotice, 3200);
    return () => window.clearTimeout(timer);
  }, [notice, clearNotice]);

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col overflow-x-hidden px-4 py-5 sm:px-6 lg:px-8">
      <Glass className="px-5 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="display text-[11px] uppercase tracking-[0.28em] text-slate">
              Optical instrument
            </p>
            <h1 className="display mt-1 text-2xl tracking-tight text-ice sm:text-3xl">
              Agent Guard Glass
            </h1>
            <p className="mt-1 text-sm text-slate">
              Security, permission, and sandbox control room for goose and ACP clients.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 text-sm lg:items-end">
            <p className="text-ice">{workspaceName}</p>
            <p className="mono text-xs text-slate">
              {workspacePath} · {configPath}
            </p>
            <p className="text-xs text-slate">
              Source · {source === "demo" ? "Live demo dataset" : "Local files"}
            </p>
          </div>
        </div>
      </Glass>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav className="flex flex-wrap gap-1">
          {VIEWS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`relative px-4 py-2 text-sm ${active ? "text-ice" : "text-slate hover:text-ice"}`}
              >
                {active ? (
                  <motion.span
                    layoutId="view-tab"
                    className="absolute inset-0 border border-[rgba(218,232,248,0.14)] bg-white/[0.04]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span className="relative">
                  {item.label}
                  <span className="ml-2 hidden text-xs text-slate sm:inline">{item.hint}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-xs ${
              posture.label === "Exposed"
                ? "text-vermilion"
                : posture.label === "Review"
                  ? "text-amber"
                  : "text-cobalt-soft"
            }`}
          >
            Posture {posture.label} · {posture.score}
          </span>
          {escalations.length > 0 ? (
            <button
              type="button"
              onClick={() => setView("diff")}
              className="text-xs text-vermilion"
            >
              {escalations.length} silent escalation{escalations.length === 1 ? "" : "s"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="border border-[rgba(218,232,248,0.14)] px-3 py-1.5 text-sm text-ice hover:border-[#60a5fa]/50"
          >
            Load local config
          </button>
          <button
            type="button"
            onClick={() => void copyYaml()}
            className="border border-[rgba(218,232,248,0.14)] px-3 py-1.5 text-sm text-ice hover:border-[#60a5fa]/50"
          >
            Copy YAML
          </button>
          <button
            type="button"
            onClick={downloadYaml}
            className="border border-[rgba(218,232,248,0.14)] px-3 py-1.5 text-sm text-ice hover:border-[#60a5fa]/50"
          >
            Download YAML
          </button>
          {source === "local" ? (
            <button
              type="button"
              onClick={loadDemo}
              className="px-3 py-1.5 text-sm text-slate hover:text-ice"
            >
              Restore demo
            </button>
          ) : null}
        </div>
      </div>

      <main className="mt-6 min-w-0 flex-1 pb-16">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 26 }}
        >
          {view === "matrix" ? <MatrixView /> : null}
          {view === "diff" ? <DiffView /> : null}
          {view === "timeline" ? <TimelineView /> : null}
          {view === "sandbox" ? <SandboxView /> : null}
        </motion.div>
      </main>

      <ImportDrawer />

      <AnimatePresence>
        {notice ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 border border-[rgba(218,232,248,0.14)] bg-[#0e131b]/90 px-4 py-2 text-sm text-ice backdrop-blur"
          >
            {notice}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
