const TONS = {
  neutre: "bg-sable-100 text-encre/75 ring-sable-300/70",
  vert: "bg-brand-50 text-brand-800 ring-brand-200",
  bleu: "bg-sky-50 text-sky-800 ring-sky-200",
  ambre: "bg-accent-50 text-accent-700 ring-accent-200",
  rouge: "bg-red-50 text-red-700 ring-red-200",
  violet: "bg-violet-50 text-violet-800 ring-violet-200",
  marque: "bg-brand-50 text-brand-800 ring-brand-200",
};

export default function Badge({ ton = "neutre", point = false, children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONS[ton]} ${className}`}
    >
      {point && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

export const STATUTS_APPARTEMENT = {
  libre: { libelle: "Libre", ton: "vert" },
  reserve: { libelle: "Réservé", ton: "bleu" },
  occupe: { libelle: "Occupé", ton: "ambre" },
  archive: { libelle: "Archivé", ton: "neutre" },
};

export const STATUTS_RESERVATION = {
  en_attente: { libelle: "En attente", ton: "violet" },
  confirmee: { libelle: "Confirmée", ton: "vert" },
  terminee: { libelle: "Terminée", ton: "neutre" },
  annulee: { libelle: "Annulée", ton: "rouge" },
};

export const MODES_PAIEMENT = {
  virement: "Virement",
  especes: "Espèces",
  carte: "Carte bancaire",
  cheque: "Chèque",
  mobile: "Mobile money",
};

export function BadgeStatut({ statut, type = "appartement" }) {
  const table = type === "reservation" ? STATUTS_RESERVATION : STATUTS_APPARTEMENT;
  const s = table[statut] || { libelle: statut, ton: "neutre" };
  return (
    <Badge ton={s.ton} point>
      {s.libelle}
    </Badge>
  );
}
