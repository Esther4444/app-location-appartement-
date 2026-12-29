import { AlertTriangle, RotateCw } from "lucide-react";

export function Spinner({ className = "size-5" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Message visible pendant un chargement. */
export function Chargement({ message = "Chargement en cours…", className = "" }) {
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-3 py-16 text-brand-700 ${className}`}>
      <Spinner className="size-7" />
      <p className="text-sm font-medium text-encre/70">{message}</p>
    </div>
  );
}

export function Squelette({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-sable-200/80 ${className}`} aria-hidden />;
}

/** Bloc d'erreur avec bouton « Réessayer ». */
export function BlocErreur({ message = "Les données n'ont pas pu être chargées.", onReessayer }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="size-5" />
      </span>
      <div>
        <p className="font-semibold text-red-900">Un problème est survenu</p>
        <p className="mt-1 text-sm text-red-800/80">{message}</p>
      </div>
      {onReessayer && (
        <button
          onClick={onReessayer}
          className="mt-1 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-100"
        >
          <RotateCw className="size-4" /> Réessayer
        </button>
      )}
    </div>
  );
}
