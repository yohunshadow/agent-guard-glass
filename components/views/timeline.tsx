"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Glass } from "@/components/glass";
import { useGuard } from "@/components/guard-store";
import { formatTimestamp } from "@/lib/events";
import type { EventSeverity, EventType, SecurityEvent } from "@/lib/types";

const TYPE_LABEL: Record<EventType, string> = {
  prompt_injection: "Prompt injection",
  failed_tool: "Failed tool",
  secret_leak: "Secret leak",
};

export function TimelineView() {
  const { events } = useGuard();
  const [type, setType] = useState<EventType | "all">("all");
  const [severity, setSeverity] = useState<EventSeverity | "all">("all");
  const [session, setSession] = useState<string>("all");
  const [selected, setSelected] = useState<SecurityEvent | null>(events[0] ?? null);

  const sessions = useMemo(
    () => [...new Map(events.map((event) => [event.sessionId, event.sessionLabel])).entries()],
    [events],
  );

  const filtered = useMemo(() => {
    return events
      .filter((event) => (type === "all" ? true : event.type === type))
      .filter((event) => (severity === "all" ? true : event.severity === severity))
      .filter((event) => (session === "all" ? true : event.sessionId === session))
      .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
  }, [events, type, severity, session]);

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h2 className="display text-3xl tracking-tight text-ice">Security timeline</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
          Prompt-injection findings, failed tool calls, and secret interceptions across
          sessions. User decisions stay visible after the approval card disappears.
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:flex-row">
        <Filter
          label="Type"
          value={type}
          onChange={(value) => setType(value as EventType | "all")}
          options={[
            ["all", "All types"],
            ["prompt_injection", "Prompt injection"],
            ["failed_tool", "Failed tool"],
            ["secret_leak", "Secret leak"],
          ]}
        />
        <Filter
          label="Severity"
          value={severity}
          onChange={(value) => setSeverity(value as EventSeverity | "all")}
          options={[
            ["all", "All severities"],
            ["critical", "Critical"],
            ["high", "High"],
            ["medium", "Medium"],
            ["low", "Low"],
          ]}
        />
        <Filter
          label="Session"
          value={session}
          onChange={setSession}
          options={[["all", "All sessions"], ...sessions]}
        />
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Glass className="w-full min-w-0 max-w-full overflow-hidden">
          <ol className="min-w-0">
            {filtered.map((event) => {
              const active = selected?.id === event.id;
              return (
                <li key={event.id} className="min-w-0 border-b border-[rgba(218,232,248,0.06)] last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setSelected(event)}
                    className={`grid w-full min-w-0 max-w-full gap-2 px-5 py-4 text-left transition md:grid-cols-[110px_minmax(0,1fr)] ${
                      active ? "bg-white/[0.035]" : "hover:bg-white/[0.02]"
                    }`}
                  >
                    <span className="mono text-xs text-slate">{formatTimestamp(event.timestamp)}</span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] uppercase tracking-[0.16em] ${
                            event.severity === "critical"
                              ? "text-vermilion"
                              : event.severity === "high"
                                ? "text-amber"
                                : "text-cobalt-soft"
                          }`}
                        >
                          {TYPE_LABEL[event.type]}
                        </span>
                        {event.decision ? (
                          <span className="mono text-[11px] text-ice/70">
                            decision · {event.decision.replace("_", " ")}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1 block break-words text-[15px] text-ice">{event.title}</span>
                      <span className="mt-1 block break-words text-sm text-slate">{event.sessionLabel}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {filtered.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate">No events match these filters.</p>
          ) : null}
        </Glass>

        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <Inspector event={selected} />
            </motion.div>
          ) : (
            <Glass className="min-w-0 px-5 py-8 text-sm text-slate">Select an event to inspect it.</Glass>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block min-w-0 flex-1">
      <span className="mb-1 block text-xs uppercase tracking-[0.16em] text-slate">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full max-w-full border border-[rgba(218,232,248,0.09)] bg-[#0e131b] px-3 py-2 text-sm text-ice outline-none"
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Inspector({ event }: { event: SecurityEvent }) {
  return (
    <Glass className="min-w-0 p-5">
      <p className="text-xs uppercase tracking-[0.18em] text-slate">Inspector</p>
      <h3 className="display mt-3 break-words text-xl text-ice">{event.title}</h3>
      <p className="mt-3 break-words text-sm leading-6 text-slate">{event.summary}</p>
      <dl className="mt-4 space-y-2 text-sm">
        <Row label="Tool" value={event.tool} mono />
        <Row label="Session" value={event.sessionId} mono />
        {event.findingId ? <Row label="Finding" value={event.findingId} mono /> : null}
        {event.decision ? <Row label="Decision" value={event.decision.replace("_", " ")} /> : null}
        {event.errorCategory ? <Row label="Category" value={event.errorCategory} /> : null}
        {typeof event.latencyMs === "number" ? (
          <Row label="Latency" value={`${event.latencyMs} ms`} mono />
        ) : null}
      </dl>
      {event.redactedPreview ? (
        <pre className="mono mt-4 overflow-x-auto border border-[rgba(218,232,248,0.09)] bg-black/20 p-3 text-xs text-ice">
          {event.redactedPreview}
        </pre>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-ice/85">{event.remediation}</p>
      <pre className="mono scroll-thin mt-4 max-h-64 max-w-full overflow-auto border border-[rgba(218,232,248,0.09)] bg-black/25 p-3 text-[11px] leading-5 text-slate">
        {JSON.stringify(event.raw, null, 2)}
      </pre>
    </Glass>
  );
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate">{label}</dt>
      <dd className={`text-right text-ice ${mono ? "mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}
