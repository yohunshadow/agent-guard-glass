"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Glass } from "@/components/glass";
import { useGuard } from "@/components/guard-store";

export function ImportDrawer() {
  const { importOpen, setImportOpen, importLocal } = useGuard();
  const [permissionYaml, setPermissionYaml] = useState("");
  const [baselineYaml, setBaselineYaml] = useState("");
  const [sessionJson, setSessionJson] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!importOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setImportOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [importOpen, setImportOpen]);

  async function readFile(file: File, target: "permission" | "baseline" | "session") {
    const text = await file.text();
    if (target === "permission") setPermissionYaml(text);
    if (target === "baseline") setBaselineYaml(text);
    if (target === "session") setSessionJson(text);
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const files = [...event.dataTransfer.files];
    for (const file of files) {
      const name = file.name.toLowerCase();
      if (name.endsWith(".json")) void readFile(file, "session");
      else if (name.includes("baseline")) void readFile(file, "baseline");
      else void readFile(file, "permission");
    }
  }

  function submit() {
    try {
      setError(null);
      importLocal({
        permissionYaml,
        baselineYaml,
        sessionJson,
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not import those files.");
    }
  }

  return (
    <AnimatePresence>
      {importOpen ? (
        <motion.div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setImportOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="w-full max-w-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Glass className="max-h-[88vh] overflow-y-auto p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="display text-2xl text-ice">Load local config</h2>
                  <p className="mt-2 text-sm leading-6 text-slate">
                    Drop or paste <span className="mono">~/.config/goose/permission.yaml</span>.
                    Files are parsed entirely in this browser. Nothing is uploaded.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="text-sm text-slate hover:text-ice"
                >
                  Close
                </button>
              </div>

              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`mt-5 border border-dashed px-4 py-8 text-center text-sm ${
                  dragging
                    ? "border-[#60a5fa]/60 text-ice"
                    : "border-[rgba(218,232,248,0.16)] text-slate"
                }`}
              >
                Drop permission.yaml, an optional baseline YAML, or a session JSON log.
              </div>

              <Field
                label="Active permission.yaml"
                value={permissionYaml}
                onChange={setPermissionYaml}
                placeholder="Paste the current goose permission file"
              />
              <Field
                label="Baseline permission.yaml (optional)"
                value={baselineYaml}
                onChange={setBaselineYaml}
                placeholder="Paste the committed or previously reviewed policy"
              />
              <Field
                label="Session JSON log (optional)"
                value={sessionJson}
                onChange={setSessionJson}
                placeholder='{"events":[...]}'
              />

              {error ? <p className="mt-3 text-sm text-vermilion">{error}</p> : null}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="px-3 py-2 text-sm text-slate hover:text-ice"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={!permissionYaml.trim()}
                  className="border border-[#3b82f6]/40 px-4 py-2 text-sm text-cobalt-soft disabled:opacity-40"
                >
                  Parse locally
                </button>
              </div>
            </Glass>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="mt-4 block">
      <span className="mb-2 block text-xs uppercase tracking-[0.16em] text-slate">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={6}
        className="mono w-full resize-y border border-[rgba(218,232,248,0.09)] bg-black/20 px-3 py-2 text-xs leading-5 text-ice outline-none placeholder:text-slate/60"
      />
    </label>
  );
}
