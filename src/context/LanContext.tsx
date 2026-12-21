// Steg 3 · Context: dela data med många komponenter utan att skicka props genom varje nivå.
// Providern äger lånelistan (via useLocalStorage) och ger barnen listan + en dispatch som sköter reducer.
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.ts";
import { lanReducer } from "../utils/lanReducer.ts";
import type { Lan, LanAction } from "../types.ts";

export type LanContextVarde = {
  lan: Lan[];
  dispatch: (action: LanAction) => void;
};

// null betyder "ingen provider ovanför oss" — det är felet som useLan rapporterar.
const LanContext = createContext<LanContextVarde | null>(null);

export function LanProvider({ children }: { children: ReactNode }) {
  const [lan, setLan] = useLocalStorage<Lan[]>("lan", []);

  function dispatch(action: LanAction) {
    // Formeln (prev) => ... är viktig: två dispatch i samma händelse hanteras då i tur,
    // och aldrig mot ett gamalt värde från den här rendering.
    setLan((prev) => lanReducer(prev, action));
  }

  return <LanContext.Provider value={{ lan, dispatch }}>{children}</LanContext.Provider>;
}

export function useLan(): LanContextVarde {
  const varde = useContext(LanContext);
  if (!varde) {
    throw new Error("useLan måste användas inuti en LanProvider");
  }
  return varde;
}
