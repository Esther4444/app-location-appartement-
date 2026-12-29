"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { ConfirmationProvider } from "./Confirmation";

const ToastContext = createContext(null);

const STYLES = {
  succes: { icone: CheckCircle2, classes: "text-emerald-600", barre: "bg-emerald-500" },
  erreur: { icone: XCircle, classes: "text-red-600", barre: "bg-red-500" },
  info: { icone: Info, classes: "text-brand-600", barre: "bg-brand-500" },
};

/** Fournit les notifications (après un enregistrement, en cas d'erreur) et les confirmations. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const compteur = useRef(0);

  const fermer = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const afficher = useCallback(
    (type, message, titre) => {
      const id = ++compteur.current;
      setToasts((t) => [...t.slice(-3), { id, type, message, titre }]);
      setTimeout(() => fermer(id), type === "erreur" ? 7000 : 4500);
    },
    [fermer]
  );

  const api = useMemo(
    () => ({
      succes: (message, titre) => afficher("succes", message, titre),
      erreur: (message, titre = "Erreur") => afficher("erreur", message, titre),
      info: (message, titre) => afficher("info", message, titre),
    }),
    [afficher]
  );

  return (
    <ToastContext.Provider value={api}>
      <ConfirmationProvider>{children}</ConfirmationProvider>
      <div
        aria-live="polite"
        className="non-imprimable pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:bottom-auto sm:top-4 sm:items-end"
      >
        {toasts.map((t) => {
          const S = STYLES[t.type];
          return (
            <div
              key={t.id}
              role={t.type === "erreur" ? "alert" : "status"}
              className="pointer-events-auto relative flex w-full max-w-sm animate-glisse items-start gap-3 overflow-hidden rounded-2xl bg-white p-4 pl-5 shadow-flottant ring-1 ring-sable-200"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${S.barre}`} aria-hidden />
              <S.icone className={`mt-0.5 size-5 shrink-0 ${S.classes}`} aria-hidden />
              <div className="min-w-0 flex-1 text-sm">
                {t.titre && <p className="font-semibold text-encre">{t.titre}</p>}
                <p className="text-encre/75">{t.message}</p>
              </div>
              <button
                onClick={() => fermer(t.id)}
                className="-m-1 rounded-md p-1 text-encre/40 hover:bg-sable-100 hover:text-encre"
                aria-label="Fermer la notification"
              >
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast doit être utilisé dans <ToastProvider>.");
  return ctx;
}
