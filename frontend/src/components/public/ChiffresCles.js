"use client";

import { publicApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { montant } from "@/lib/format";

/** Bandeau de chiffres posé en bas de la photo d'accueil, calculé à partir du catalogue. */
export default function ChiffresCles() {
  const { donnees } = useDonnees(() => publicApi.appartements(), []);
  const liste = donnees || [];
  const minimum = (periodicite) => {
    const tarifs = liste.filter((a) => a.periodicite === periodicite).map((a) => a.tarif);
    return tarifs.length ? montant(Math.min(...tarifs)) : "—";
  };

  const chiffres = donnees
    ? [
        [liste.length, "appartements meublés"],
        [liste.filter((a) => a.statut === "libre").length, "disponibles maintenant"],
        [minimum("nuit"), "par nuit"],
        liste.some((a) => a.periodicite === "mois")
          ? [minimum("mois"), "dès, par mois"]
          : [`${Math.max(0, ...liste.map((a) => a.capacite))} pers.`, "capacité maximale"],
      ]
    : null;

  return (
    <dl className="grid grid-cols-2 divide-white/10 overflow-hidden rounded-2xl bg-[#0b201e]/70 ring-1 ring-white/10 backdrop-blur-md md:grid-cols-4 md:divide-x">
      {(chiffres || Array.from({ length: 4 }, () => ["", ""])).map(([valeur, libelle], i) => (
        <div key={i} className="flex flex-col-reverse items-center gap-1 px-4 py-5 text-center">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
            {libelle || <span className="inline-block h-3 w-24 animate-pulse rounded bg-white/10" />}
          </dt>
          <dd className="font-display text-2xl font-semibold text-[#f2d28f] sm:text-3xl">
            {chiffres ? valeur : <span className="inline-block h-7 w-14 animate-pulse rounded bg-white/10" />}
          </dd>
        </div>
      ))}
    </dl>
  );
}
