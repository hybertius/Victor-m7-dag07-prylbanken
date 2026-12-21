// Steg 1 · En egen hook: en funktion som börjar med "use" och som får använda andra hooks.
// useLocalStorage fungerar som useState, men värdet sparas i webbläsaren och finns kvar efter omladdning.
// Vid första rendering läses ett sparat värde, och varje ändring skrivs tillbaka.
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

export function useLocalStorage<T>(nyckel: string, startvarde: T): [T, Dispatch<SetStateAction<T>>] {
  // Lazy initial state: funktionen körs bara vid den första rendering, inte vid varje uppdatering.
  const [varde, setVarde] = useState<T>(() => {
    try {
      const sparat = localStorage.getItem(nyckel);
      return sparat === null ? startvarde : (JSON.parse(sparat) as T);
    } catch {
      return startvarde;
    }
  });

  useEffect(() => {
    localStorage.setItem(nyckel, JSON.stringify(varde));
  }, [nyckel, varde]);

  return [varde, setVarde];
}
