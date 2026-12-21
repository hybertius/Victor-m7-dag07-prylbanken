// Steg 2 · Flytta logik ur komponenten till en hook. App blir kortare och hämtningen kan återanvändas.
// Hooken äger allt hämtningslivet: laddar → klar, eller laddar → fel, och en ny chans via forsokIgen.
import { useEffect, useState } from "react";
import { hamtaPrylar } from "../api/prylar.ts";
import type { Hamtning } from "../types.ts";

export function usePrylar(): { hamtning: Hamtning; forsokIgen: () => void } {
  const [hamtning, setHamtning] = useState<Hamtning>({ status: "laddar" });
  const [forsok, setForsok] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    hamtaPrylar(controller.signal)
      .then((prylar) => setHamtning({ status: "klar", prylar }))
      .catch((err: unknown) => {
        // Avbryts hämtningen (om komponenten tas bort eller forsok ökar) är det ingen riktig felbild.
        if (err instanceof DOMException && err.name === "AbortError") return;
        const meddelande = err instanceof Error ? err.message : "Något gick fel";
        setHamtning({ status: "fel", meddelande });
      });
    return () => controller.abort();
  }, [forsok]);

  // Uppräkningen är det som får effekten att köras igen. Värdet i sig spelar ingen roll.
  function forsokIgen() {
    setHamtning({ status: "laddar" });
    setForsok((f) => f + 1);
  }

  return { hamtning, forsokIgen };
}
