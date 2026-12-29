"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import Modal from "./Modal";
import Button from "./Button";

const ConfirmationContext = createContext(null);

/**
 * Confirmation demandée avant une action sensible (annulation, archivage…).
 * Utilisation : const confirmer = useConfirmation();
 *               if (await confirmer({ titre, message, danger: true })) { … }
 * Avec `motif: true`, renvoie { motif } (ou false si l'utilisateur renonce).
 */
export function ConfirmationProvider({ children }) {
  const [demande, setDemande] = useState(null);
  const [motif, setMotif] = useState("");
  const resolution = useRef(null);

  const confirmer = useCallback((options) => {
    setMotif("");
    setDemande(options);
    return new Promise((resolve) => {
      resolution.current = resolve;
    });
  }, []);

  const repondre = (valeur) => {
    resolution.current?.(valeur);
    setDemande(null);
  };

  const Icone = demande?.danger ? AlertTriangle : HelpCircle;

  return (
    <ConfirmationContext.Provider value={confirmer}>
      {children}
      <Modal
        ouvert={!!demande}
        onFermer={() => repondre(false)}
        titre={demande?.titre}
        taille="sm"
        pied={
          <>
            <Button variante="secondaire" onClick={() => repondre(false)}>
              {demande?.libelleAnnuler || "Retour"}
            </Button>
            <Button
              variante={demande?.danger ? "danger" : "primaire"}
              onClick={() => repondre(demande?.motif ? { motif: motif.trim() } : true)}
            >
              {demande?.libelleConfirmer || "Confirmer"}
            </Button>
          </>
        }
      >
        <div className="flex gap-4">
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full ${
              demande?.danger ? "bg-red-50 text-red-600" : "bg-brand-50 text-brand-700"
            }`}
          >
            <Icone className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 space-y-3 text-[15px] text-encre/75">
            <div>{demande?.message}</div>
            {demande?.motif && (
              <div>
                <label htmlFor="motif-confirmation" className="mb-1.5 block text-sm font-semibold text-encre/85">
                  {demande.libelleMotif || "Motif (facultatif)"}
                </label>
                <textarea
                  id="motif-confirmation"
                  rows={2}
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  className="block w-full rounded-xl border border-sable-300 px-3.5 py-2.5 text-[15px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                />
              </div>
            )}
          </div>
        </div>
      </Modal>
    </ConfirmationContext.Provider>
  );
}

export function useConfirmation() {
  const ctx = useContext(ConfirmationContext);
  if (!ctx) throw new Error("useConfirmation doit être utilisé dans <ConfirmationProvider>.");
  return ctx;
}
