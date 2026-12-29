"use client";

import { useId } from "react";
import { AlertCircle, ChevronDown } from "lucide-react";

const base =
  "block w-full rounded-xl border bg-white px-3.5 text-[15px] text-encre placeholder:text-encre/40 transition-colors outline-none disabled:bg-sable-100 disabled:text-encre/50";
const etat = (erreur) =>
  erreur
    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100"
    : "border-sable-300 hover:border-sable-300/100 focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

/**
 * Enveloppe commune : libellé, aide et message d'erreur reliés au champ (accessibilité).
 */
export function Champ({ label, aide, erreur, requis, children, className = "", id: idFourni }) {
  const genere = useId();
  const id = idFourni || genere;
  const idAide = aide ? `${id}-aide` : undefined;
  const idErreur = erreur ? `${id}-erreur` : undefined;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-encre/85">
          {label}
          {requis && <span className="ml-0.5 text-red-600" aria-hidden>*</span>}
        </label>
      )}
      {children({
        id,
        "aria-invalid": erreur ? true : undefined,
        "aria-describedby": [idErreur, idAide].filter(Boolean).join(" ") || undefined,
        "aria-required": requis || undefined,
      })}
      {erreur ? (
        <p id={idErreur} className="mt-1.5 flex items-start gap-1.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {erreur}
        </p>
      ) : (
        aide && (
          <p id={idAide} className="mt-1.5 text-sm text-encre/55">
            {aide}
          </p>
        )
      )}
    </div>
  );
}

export function Input({ label, aide, erreur, requis, className, prefixe, suffixe, ...props }) {
  return (
    <Champ label={label} aide={aide} erreur={erreur} requis={requis} className={className} id={props.id}>
      {(a11y) => (
        <div className="relative">
          {prefixe && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-encre/45">{prefixe}</span>}
          <input
            {...props}
            {...a11y}
            className={`${base} ${etat(erreur)} h-11 ${prefixe ? "pl-10" : ""} ${suffixe ? "pr-12" : ""}`}
          />
          {suffixe && <span className="absolute inset-y-0 right-2 flex items-center">{suffixe}</span>}
        </div>
      )}
    </Champ>
  );
}

export function Select({ label, aide, erreur, requis, className, children, ...props }) {
  return (
    <Champ label={label} aide={aide} erreur={erreur} requis={requis} className={className} id={props.id}>
      {(a11y) => (
        <div className="relative">
          <select {...props} {...a11y} className={`${base} ${etat(erreur)} h-11 appearance-none pr-10`}>
            {children}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-encre/50" aria-hidden />
        </div>
      )}
    </Champ>
  );
}

export function Textarea({ label, aide, erreur, requis, className, ...props }) {
  return (
    <Champ label={label} aide={aide} erreur={erreur} requis={requis} className={className} id={props.id}>
      {(a11y) => <textarea rows={3} {...props} {...a11y} className={`${base} ${etat(erreur)} py-2.5 resize-y`} />}
    </Champ>
  );
}

/** Bandeau récapitulatif d'erreurs en haut d'un formulaire. */
export function ResumeErreurs({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
