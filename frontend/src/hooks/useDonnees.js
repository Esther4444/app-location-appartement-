"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Charge des données asynchrones et expose les états chargement / erreur.
 * const { donnees, chargement, erreur, recharger, setDonnees } = useDonnees(() => api.lister(), []);
 */
export function useDonnees(charger, deps = []) {
  const [etat, setEtat] = useState({ donnees: null, chargement: true, erreur: null });
  const chargerRef = useRef(charger);
  const appel = useRef(0);

  useEffect(() => {
    chargerRef.current = charger;
  });

  const recharger = useCallback(async ({ silencieux = false } = {}) => {
    const numero = ++appel.current;
    if (!silencieux) setEtat((e) => ({ ...e, chargement: true, erreur: null }));
    try {
      const donnees = await chargerRef.current();
      if (numero === appel.current) setEtat({ donnees, chargement: false, erreur: null });
    } catch (erreur) {
      if (numero === appel.current) setEtat((e) => ({ ...e, chargement: false, erreur }));
    }
  }, []);

  useEffect(() => {
    recharger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const setDonnees = useCallback(
    (maj) => setEtat((e) => ({ ...e, donnees: typeof maj === "function" ? maj(e.donnees) : maj })),
    []
  );

  return { ...etat, recharger, setDonnees };
}
