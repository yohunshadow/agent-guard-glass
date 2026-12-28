"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { detectEscalations } from "@/lib/diff";
import { parseSessionLog } from "@/lib/events";
import {
  cloneDocument,
  parsePermissionYaml,
  restoreUserLevel,
  serializePermissionYaml,
  setUserLevel,
} from "@/lib/permission";
import { measurePosture } from "@/lib/posture";
import {
  SAMPLE_BASELINE,
  SAMPLE_CURRENT,
  SAMPLE_EVENTS,
  SAMPLE_SANDBOX_NODES,
  SAMPLE_WORKSPACE,
} from "@/lib/sample";
import type {
  PermissionDocument,
  PermissionLevel,
  SandboxNode,
  SecurityEvent,
  ViewId,
  WorkspaceSource,
} from "@/lib/types";

type GuardState = {
  view: ViewId;
  source: WorkspaceSource;
  workspaceName: string;
  workspacePath: string;
  configPath: string;
  baseline: PermissionDocument;
  current: PermissionDocument;
  events: SecurityEvent[];
  sandboxNodes: SandboxNode[];
  strictSandbox: boolean;
  importOpen: boolean;
  notice: string | null;
};

type GuardContextValue = GuardState & {
  yaml: string;
  posture: ReturnType<typeof measurePosture>;
  escalations: ReturnType<typeof detectEscalations>;
  setView: (view: ViewId) => void;
  setImportOpen: (open: boolean) => void;
  setToolLevel: (toolId: string, level: PermissionLevel) => void;
  revertEscalation: (toolId: string) => void;
  revertAllEscalations: () => void;
  setStrictSandbox: (value: boolean) => void;
  loadDemo: () => void;
  importLocal: (input: {
    permissionYaml: string;
    baselineYaml?: string;
    sessionJson?: string;
  }) => void;
  copyYaml: () => Promise<void>;
  downloadYaml: () => void;
  clearNotice: () => void;
};

const GuardContext = createContext<GuardContextValue | null>(null);

const INITIAL: GuardState = {
  view: "matrix",
  source: "demo",
  workspaceName: SAMPLE_WORKSPACE.name,
  workspacePath: SAMPLE_WORKSPACE.path,
  configPath: SAMPLE_WORKSPACE.configPath,
  baseline: cloneDocument(SAMPLE_BASELINE),
  current: cloneDocument(SAMPLE_CURRENT),
  events: SAMPLE_EVENTS,
  sandboxNodes: SAMPLE_SANDBOX_NODES,
  strictSandbox: false,
  importOpen: false,
  notice: null,
};

export function GuardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GuardState>(INITIAL);

  const yaml = serializePermissionYaml(state.current);
  const posture = measurePosture(state.current);
  const escalations = detectEscalations(state.baseline, state.current);

  const setView = useCallback((view: ViewId) => {
    setState((prev) => ({ ...prev, view }));
  }, []);

  const setImportOpen = useCallback((open: boolean) => {
    setState((prev) => ({ ...prev, importOpen: open }));
  }, []);

  const setToolLevel = useCallback((toolId: string, level: PermissionLevel) => {
    setState((prev) => ({
      ...prev,
      current: setUserLevel(prev.current, toolId, level),
    }));
  }, []);

  const revertEscalation = useCallback((toolId: string) => {
    setState((prev) => ({
      ...prev,
      current: restoreUserLevel(prev.current, prev.baseline, toolId),
      notice: `Restored ${toolId} to the baseline rule.`,
    }));
  }, []);

  const revertAllEscalations = useCallback(() => {
    setState((prev) => {
      let next = prev.current;
      for (const item of detectEscalations(prev.baseline, prev.current)) {
        next = restoreUserLevel(next, prev.baseline, item.toolId);
      }
      return {
        ...prev,
        current: next,
        notice: "All detected escalations were restored to the baseline.",
      };
    });
  }, []);

  const setStrictSandbox = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, strictSandbox: value }));
  }, []);

  const loadDemo = useCallback(() => {
    setState({ ...INITIAL, view: state.view });
  }, [state.view]);

  const importLocal = useCallback(
    (input: { permissionYaml: string; baselineYaml?: string; sessionJson?: string }) => {
      const current = parsePermissionYaml(input.permissionYaml);
      const baseline = input.baselineYaml?.trim()
        ? parsePermissionYaml(input.baselineYaml)
        : cloneDocument(current);
      const events = input.sessionJson?.trim()
        ? parseSessionLog(input.sessionJson)
        : SAMPLE_EVENTS;

      setState((prev) => ({
        ...prev,
        source: "local",
        workspaceName: "Local goose config",
        workspacePath: "Imported in this browser",
        configPath: "permission.yaml",
        baseline,
        current,
        events,
        importOpen: false,
        notice: "Local files parsed in this browser. Nothing was uploaded.",
      }));
    },
    [],
  );

  const copyYaml = useCallback(async () => {
    await navigator.clipboard.writeText(yaml);
    setState((prev) => ({ ...prev, notice: "permission.yaml copied to the clipboard." }));
  }, [yaml]);

  const downloadYaml = useCallback(() => {
    const blob = new Blob([yaml], { type: "text/yaml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "permission.yaml";
    anchor.click();
    URL.revokeObjectURL(url);
    setState((prev) => ({ ...prev, notice: "permission.yaml downloaded." }));
  }, [yaml]);

  const clearNotice = useCallback(() => {
    setState((prev) => ({ ...prev, notice: null }));
  }, []);

  const value = useMemo<GuardContextValue>(
    () => ({
      ...state,
      yaml,
      posture,
      escalations,
      setView,
      setImportOpen,
      setToolLevel,
      revertEscalation,
      revertAllEscalations,
      setStrictSandbox,
      loadDemo,
      importLocal,
      copyYaml,
      downloadYaml,
      clearNotice,
    }),
    [
      state,
      yaml,
      posture,
      escalations,
      setView,
      setImportOpen,
      setToolLevel,
      revertEscalation,
      revertAllEscalations,
      setStrictSandbox,
      loadDemo,
      importLocal,
      copyYaml,
      downloadYaml,
      clearNotice,
    ],
  );

  return <GuardContext.Provider value={value}>{children}</GuardContext.Provider>;
}

export function useGuard() {
  const value = useContext(GuardContext);
  if (!value) {
    throw new Error("useGuard must be used inside GuardProvider.");
  }
  return value;
}
