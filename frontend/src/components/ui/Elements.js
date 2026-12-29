"use client";

import { useState } from "react";
import { Building2, Search } from "lucide-react";

export function Carte({ className = "", children, as: Balise = "section", ...props }) {
  return (
    <Balise className={`min-w-0 rounded-2xl bg-white shadow-carte ring-1 ring-sable-200/80 ${className}`} {...props}>
      {children}
    </Balise>
  );
}

export function TitreCarte({ titre, sousTitre, action, icone: Icone }) {
  return (
    <div className="flex items-center gap-3 border-b border-sable-200 px-5 py-4">
      {Icone && (
        <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Icone className="size-[18px]" aria-hidden />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold">{titre}</h2>
        {sousTitre && <p className="text-sm text-encre/55">{sousTitre}</p>}
      </div>
      {action}
    </div>
  );
}

/** En-tête commun à toutes les pages de gestion. */
export function EnTetePage({ titre, description, actions, retour }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {retour}
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">{titre}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-encre/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const TONS_STAT = {
  vert: "bg-emerald-50 text-emerald-700",
  bleu: "bg-sky-50 text-sky-700",
  ambre: "bg-amber-50 text-amber-700",
  rouge: "bg-red-50 text-red-600",
  marque: "bg-brand-50 text-brand-700",
  violet: "bg-violet-50 text-violet-700",
};

export function CarteStat({ libelle, valeur, detail, icone: Icone, ton = "marque", accent = false, className = "" }) {
  return (
    <Carte
      as="div"
      className={`p-4 sm:p-5 ${accent ? "bg-brand-800! text-white ring-brand-900!" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`text-sm font-medium ${accent ? "text-brand-100" : "text-encre/60"}`}>{libelle}</p>
        {Icone && (
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${accent ? "bg-white/10 text-accent-300" : TONS_STAT[ton]}`}>
            <Icone className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      {/* Les montants en FCFA sont longs (« 3 450 000 FCFA ») : on réduit la taille pour qu'ils tiennent. */}
      <p
        className={`mt-2 font-display font-semibold tabular-nums ${String(valeur).length > 13 ? "text-xl" : String(valeur).length > 9 ? "text-2xl" : "text-3xl"} ${
          accent ? "text-white" : ""
        }`}
      >
        {valeur}
      </p>
      {detail && <p className={`mt-1 text-sm ${accent ? "text-brand-100/80" : "text-encre/55"}`}>{detail}</p>}
    </Carte>
  );
}

export function EtatVide({ icone: Icone = Building2, titre, message, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-sable-100 text-encre/40">
        <Icone className="size-6" aria-hidden />
      </span>
      <p className="mt-4 font-semibold">{titre}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-encre/55">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Recherche({ valeur, onChange, placeholder = "Rechercher…", className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-encre/40" aria-hidden />
      <input
        type="search"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-xl border border-sable-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
      />
    </div>
  );
}

/** Filtres sous forme de pastilles (défilement horizontal sur téléphone). */
export function Filtres({ options, valeur, onChange, label = "Filtrer" }) {
  return (
    <div role="radiogroup" aria-label={label} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {options.map((o) => {
        const actif = o.valeur === valeur;
        return (
          <button
            key={o.valeur}
            role="radio"
            aria-checked={actif}
            onClick={() => onChange(o.valeur)}
            className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors ${
              actif ? "bg-brand-800 text-white" : "bg-white text-encre/70 ring-1 ring-inset ring-sable-300 hover:bg-sable-100"
            }`}
          >
            {o.libelle}
            {o.nombre !== undefined && (
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${actif ? "bg-white/15" : "bg-sable-100"}`}>{o.nombre}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Onglets({ onglets, actif, onChange }) {
  return (
    <div role="tablist" className="-mx-1 flex gap-1 overflow-x-auto border-b border-sable-200 px-1">
      {onglets.map((o) => (
        <button
          key={o.valeur}
          role="tab"
          aria-selected={actif === o.valeur}
          onClick={() => onChange(o.valeur)}
          className={`relative inline-flex h-11 shrink-0 items-center gap-2 px-3 text-sm font-semibold transition-colors ${
            actif === o.valeur ? "text-brand-800" : "text-encre/55 hover:text-encre"
          }`}
        >
          {o.icone && <o.icone className="size-4" aria-hidden />}
          {o.libelle}
          {o.nombre !== undefined && <span className="rounded-full bg-sable-100 px-1.5 text-xs tabular-nums text-encre/70">{o.nombre}</span>}
          {actif === o.valeur && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-700" aria-hidden />}
        </button>
      ))}
    </div>
  );
}

/** Photo avec repli élégant si l'image est absente ou ne charge pas. */
export function Photo({ src, alt, className = "" }) {
  const [erreur, setErreur] = useState(false);
  if (!src || erreur) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-brand-100 via-sable-100 to-accent-100 ${className}`} aria-label={alt} role="img">
        <Building2 className="size-10 text-brand-700/40" aria-hidden />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setErreur(true)} className={`object-cover ${className}`} />;
}

export function Avatar({ nom, className = "size-9 text-sm" }) {
  const lettres = (nom || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-800 ${className}`} aria-hidden>
      {lettres}
    </span>
  );
}

export function LigneInfo({ libelle, children }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 text-sm">
      <dt className="text-encre/55">{libelle}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}
