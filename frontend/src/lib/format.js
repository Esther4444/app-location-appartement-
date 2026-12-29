import { DEVISE } from "./config";

const formateurMontant = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: DEVISE,
  maximumFractionDigits: 0,
});

export function montant(valeur) {
  // L'espace fine des milliers (U+202F) est presque invisible avec certaines polices :
  // on la remplace par une espace insécable normale (« 350 000 FCFA »).
  return formateurMontant.format(Number(valeur) || 0).replace(/ /g, " ");
}

const formateurDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const formateurDateLongue = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const formateurMois = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

/** Convertit "AAAA-MM-JJ" en Date locale (sans décalage de fuseau). */
export function versDate(iso) {
  if (!iso) return null;
  if (iso instanceof Date) return iso;
  const [a, m, j] = String(iso).slice(0, 10).split("-").map(Number);
  return new Date(a, m - 1, j);
}

/** Convertit une Date en "AAAA-MM-JJ". */
export function versIso(date) {
  const d = versDate(date);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const j = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${j}`;
}

export function date(iso) {
  return iso ? formateurDate.format(versDate(iso)) : "—";
}

export function dateLongue(iso) {
  return iso ? formateurDateLongue.format(versDate(iso)) : "—";
}

export function mois(d) {
  const t = formateurMois.format(versDate(d));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function periode(debut, fin) {
  return `${date(debut)} → ${date(fin)}`;
}

export function initiales(nom = "") {
  return nom
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

export function pluriel(n, singulier, plurielForme) {
  return `${n} ${n > 1 ? plurielForme || singulier + "s" : singulier}`;
}
