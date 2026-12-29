import Link from "next/link";
import { Spinner } from "./Chargement";

const VARIANTES = {
  primaire:
    "bg-brand-700 text-white hover:bg-brand-800 active:bg-brand-900 shadow-sm shadow-brand-900/20 disabled:bg-brand-700/60",
  secondaire:
    "bg-white text-encre ring-1 ring-inset ring-sable-300 hover:bg-sable-100 active:bg-sable-200 disabled:text-encre/50",
  fantome: "text-encre/80 hover:bg-sable-200/70 hover:text-encre disabled:text-encre/40",
  accent: "bg-accent-400 text-brand-950 hover:bg-accent-300 active:bg-accent-500 shadow-sm disabled:opacity-60",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm disabled:bg-red-600/60",
  "danger-doux": "text-red-700 bg-red-50 hover:bg-red-100 ring-1 ring-inset ring-red-200 disabled:opacity-60",
};

const TAILLES = {
  sm: "h-8 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-base gap-2 rounded-xl",
  icone: "h-9 w-9 rounded-lg justify-center",
};

export function classesBouton({ variante = "primaire", taille = "md", className = "" } = {}) {
  return `inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed select-none ${VARIANTES[variante]} ${TAILLES[taille]} ${className}`;
}

export default function Button({
  variante,
  taille,
  className,
  chargement = false,
  icone: Icone,
  href,
  children,
  disabled,
  type = "button",
  ...props
}) {
  const classes = classesBouton({ variante, taille, className });
  const contenu = (
    <>
      {chargement ? <Spinner className="size-4" /> : Icone ? <Icone className="size-4 shrink-0" aria-hidden /> : null}
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {contenu}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled || chargement} aria-busy={chargement} {...props}>
      {contenu}
    </button>
  );
}
