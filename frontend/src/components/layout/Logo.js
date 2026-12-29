import Link from "next/link";
import { APP_NOM } from "@/lib/config";

/**
 * Logo des Résidences B&B : l'emblème (sapins et maison) sur une pastille blanche, suivi du nom.
 * La pastille garde l'emblème lisible sur la photo d'accueil comme sur fond blanc.
 * `clair` : nom écrit en blanc, pour les fonds sombres. `avecNom={false}` : emblème seul.
 */
export default function Logo({ href = "/", clair = false, avecNom = true }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label={`${APP_NOM} — accueil`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo/pastille.png"
        alt=""
        width={44}
        height={44}
        className="size-11 shrink-0 rounded-full shadow-sm ring-1 ring-black/5 transition-transform group-hover:-rotate-3"
      />
      {avecNom && (
        <span className={`font-display text-lg font-semibold tracking-tight ${clair ? "text-white" : "text-brand-900"}`}>
          {APP_NOM}
        </span>
      )}
    </Link>
  );
}
