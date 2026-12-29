"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const LARGEURS = { sm: "sm:max-w-md", md: "sm:max-w-xl", lg: "sm:max-w-3xl", xl: "sm:max-w-4xl" };

/**
 * Fenêtre modale accessible : Échap pour fermer, focus piégé à l'ouverture,
 * plein écran depuis le bas sur téléphone.
 */
export default function Modal({ ouvert, onFermer, titre, description, taille = "md", children, pied, fermable = true }) {
  const idTitre = useId();
  const panneau = useRef(null);
  // Référence stable : évite de relancer l'effet (et de voler le focus) à chaque rendu.
  const fermerRef = useRef(onFermer);
  const fermableRef = useRef(fermable);
  useEffect(() => {
    fermerRef.current = onFermer;
    fermableRef.current = fermable;
  });

  useEffect(() => {
    if (!ouvert) return;
    const precedent = document.activeElement;
    const surTouche = (e) => {
      if (e.key === "Escape" && fermableRef.current) fermerRef.current?.();
    };
    document.addEventListener("keydown", surTouche);
    const debordement = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const premier = panneau.current?.querySelector("input, select, textarea, button:not([data-fermer])");
    (premier || panneau.current)?.focus();
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = debordement;
      precedent?.focus?.();
    };
  }, [ouvert]);

  if (!ouvert) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-brand-950/45 backdrop-blur-[2px] animate-apparition non-imprimable"
        onClick={() => fermable && onFermer?.()}
        aria-hidden
      />
      <div
        ref={panneau}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitre}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-white shadow-flottant outline-none animate-apparition sm:rounded-3xl ${LARGEURS[taille]}`}
      >
        <header className="flex items-start gap-4 border-b border-sable-200 px-5 py-4 sm:px-6 non-imprimable">
          <div className="min-w-0 flex-1">
            <h2 id={idTitre} className="font-display text-xl font-semibold">
              {titre}
            </h2>
            {description && <p className="mt-0.5 text-sm text-encre/60">{description}</p>}
          </div>
          {fermable && (
            <button
              data-fermer
              onClick={onFermer}
              className="-mr-2 rounded-lg p-2 text-encre/50 hover:bg-sable-100 hover:text-encre"
              aria-label="Fermer"
            >
              <X className="size-5" />
            </button>
          )}
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {pied && (
          <footer className="flex flex-col-reverse gap-2 border-t border-sable-200 bg-sable-50/60 px-5 py-4 sm:flex-row sm:justify-end sm:rounded-b-3xl sm:px-6 non-imprimable">
            {pied}
          </footer>
        )}
      </div>
    </div>
  );
}
