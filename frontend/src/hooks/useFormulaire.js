"use client";

import { useState } from "react";
import { valider } from "@/lib/validation";

/**
 * Gestion d'un formulaire : valeurs, erreurs par champ, envoi avec état de chargement.
 * Les erreurs renvoyées par l'API (422) sont affichées sous les champs concernés.
 */
export function useFormulaire(initiales, schema = {}, croisees = []) {
  const [valeurs, setValeurs] = useState(initiales);
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const [erreurGlobale, setErreurGlobale] = useState("");
  const [soumis, setSoumis] = useState(false);

  const changer = (champ, valeur) => {
    setValeurs((v) => {
      const suivantes = { ...v, [champ]: valeur };
      // Après une première tentative, on revalide en direct pour guider l'utilisateur.
      if (soumis) setErreurs(valider(suivantes, schema, croisees));
      return suivantes;
    });
    if (!soumis) setErreurs((e) => (e[champ] ? { ...e, [champ]: undefined } : e));
  };

  /** Raccourci pour les champs : <Input {...champ("nom")} /> */
  const champ = (nom, { type } = {}) => ({
    name: nom,
    value: valeurs[nom] ?? "",
    erreur: erreurs[nom],
    onChange: (e) => changer(nom, type === "nombre" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value),
  });

  const soumettre = (action) => async (e) => {
    e?.preventDefault?.();
    setSoumis(true);
    setErreurGlobale("");
    const trouvees = valider(valeurs, schema, croisees);
    setErreurs(trouvees);
    if (Object.keys(trouvees).length) {
      setErreurGlobale("Le formulaire contient des erreurs. Corrigez les champs signalés en rouge.");
      // Place le focus sur le premier champ en erreur
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setEnvoi(true);
    try {
      await action(valeurs);
    } catch (err) {
      if (err?.erreurs && Object.keys(err.erreurs).length) {
        setErreurs(err.erreurs);
        setErreurGlobale(err.message || "Certains champs sont invalides.");
      } else {
        setErreurGlobale(err?.message || "L'enregistrement a échoué. Réessayez.");
      }
    } finally {
      setEnvoi(false);
    }
  };

  const reinitialiser = (nouvelles = initiales) => {
    setValeurs(nouvelles);
    setErreurs({});
    setErreurGlobale("");
    setSoumis(false);
  };

  return { valeurs, erreurs, envoi, erreurGlobale, changer, champ, soumettre, reinitialiser, setValeurs };
}
