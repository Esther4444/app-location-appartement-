// Règles de calcul partagées. Laravel reste la référence : ces fonctions
// servent à l'aperçu dans les formulaires et aux données d'exemple.
import { versDate, versIso } from "./format";

const JOUR = 24 * 60 * 60 * 1000;

export function aujourdhui() {
  return versIso(new Date());
}

export function ajouterJours(iso, n) {
  const d = versDate(iso);
  d.setDate(d.getDate() + n);
  return versIso(d);
}

export function nombreNuits(debut, fin) {
  if (!debut || !fin) return 0;
  return Math.max(0, Math.round((versDate(fin) - versDate(debut)) / JOUR));
}

/**
 * Calcule le montant d'un séjour.
 * - tarif "nuit" : nombre de nuits × tarif
 * - tarif "mois" : nombre de mois entamés (30 nuits) × tarif
 */
export function calculerMontant(appartement, debut, fin) {
  const nuits = nombreNuits(debut, fin);
  if (!appartement || nuits === 0) {
    return { nuits, unites: 0, libelleUnite: "", loyer: 0, caution: 0, total: 0 };
  }
  const parMois = appartement.periodicite === "mois";
  const unites = parMois ? Math.ceil(nuits / 30) : nuits;
  const loyer = unites * Number(appartement.tarif);
  const caution = Number(appartement.caution) || 0;
  return {
    nuits,
    unites,
    libelleUnite: parMois ? "mois" : unites > 1 ? "nuits" : "nuit",
    loyer,
    caution,
    total: loyer + caution,
  };
}

/** Deux périodes [debut, fin[ se chevauchent-elles ? */
export function chevauche(debutA, finA, debutB, finB) {
  return debutA < finB && debutB < finA;
}

/** Statut d'un appartement à une date donnée, d'après ses réservations actives. */
export function statutAppartement(appartement, reservations, jour = aujourdhui()) {
  if (appartement.archive) return "archive";
  const actives = reservations.filter(
    (r) => r.appartementId === appartement.id && ["confirmee", "en_attente"].includes(r.statut)
  );
  if (actives.some((r) => r.statut === "confirmee" && r.dateDebut <= jour && jour < r.dateFin)) {
    return "occupe";
  }
  if (actives.some((r) => r.dateFin > jour)) return "reserve";
  return "libre";
}

export function totalPaye(reservationId, paiements) {
  return paiements
    .filter((p) => p.reservationId === reservationId)
    .reduce((s, p) => s + Number(p.montant), 0);
}

/** Une réservation est en retard si l'échéance est passée et qu'il reste un solde. */
export function estEnRetard(reservation, reste, jour = aujourdhui()) {
  return reservation.statut === "confirmee" && reste > 0 && reservation.dateEcheance < jour;
}

export function joursDeRetard(dateEcheance, jour = aujourdhui()) {
  return nombreNuits(dateEcheance, jour);
}
