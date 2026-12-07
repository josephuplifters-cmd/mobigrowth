import { createContext, useContext } from "react";

export type Tab =
  | "planner"
  | "brandkit"
  | "campaigns"
  | "studio"
  | "workflows"
  | "connections"
  | "analytics"
  | "audit"
  | "payments";

type Actions = {
  busy: boolean;
  run: (work: () => Promise<void>) => Promise<void>;
  note: (message: string) => void;
  go: (tab: Tab) => void;
  prefill: string;
  setPrefill: (value: string) => void;
};

export const StudioActions = createContext<Actions | null>(null);

export function useActions(): Actions {
  const value = useContext(StudioActions);
  if (!value) throw new Error("Studio actions are missing");
  return value;
}
