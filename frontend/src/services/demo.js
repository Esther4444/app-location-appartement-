// Implémentation « données d'exemple » des services.
// Elle reproduit les règles de gestion que Laravel appliquera (chevauchements,
// reste dû, statuts…) et conserve les modifications dans le navigateur.
import { creerDonneesExemple } from "@/lib/donnees-exemple";
import {
  aujourdhui,
  ajouterJours,
  calculerMontant,
  chevauche,
  estEnRetard,
  joursDeRetard,
  statutAppartement,
  totalPaye,
} from "@/lib/calculs";
import { ErreurApi } from "./requete";

const CLE = "domora-demo-v3";
let memoire = null;

function charger() {
  if (memoire) return memoire;
  if (typeof window !== "undefined") {
    try {
      const sauve = JSON.parse(window.localStorage.getItem(CLE));
      if (sauve?.version === 3) memoire = sauve;
    } catch {
      /* données corrompues : on repart des exemples */
    }
  }
  memoire ??= creerDonneesExemple();
  return memoire;
}

function sauver() {
  if (typeof window !== "undefined") window.localStorage.setItem(CLE, JSON.stringify(memoire));
}

/** Simule la latence réseau pour que les états de chargement soient visibles. */
const attendre = (ms = 350 + Math.random() * 300) => new Promise((r) => setTimeout(r, ms));

const copie = (v) => structuredClone(v);
const prochainId = (liste) => Math.max(0, ...liste.map((e) => e.id)) + 1;
const numero = (prefixe, id) => `${prefixe}-${new Date().getFullYear()}-${String(id).padStart(3, "0")}`;

function introuvable(quoi) {
  throw new ErreurApi(`${quoi} introuvable.`, { statut: 404 });
}

export function reinitialiserDemo() {
  memoire = creerDonneesExemple();
  sauver();
}

/* --------------------------- Enrichissements --------------------------- */

function enrichirReservation(r, db) {
  const paye = totalPaye(r.id, db.paiements);
  const reste = r.statut === "annulee" ? 0 : Math.max(0, r.montantTotal - paye);
  const appartement = db.appartements.find((a) => a.id === r.appartementId);
  const locataire = db.locataires.find((l) => l.id === r.locataireId);
  return {
    ...r,
    appartement: appartement && {
      id: appartement.id,
      nom: appartement.nom,
      reference: appartement.reference,
      adresse: appartement.adresse,
      ville: appartement.ville,
      tarif: appartement.tarif,
      periodicite: appartement.periodicite,
    },
    locataire: locataire && {
      id: locataire.id,
      nomComplet: `${locataire.prenom} ${locataire.nom}`,
      email: locataire.email,
      telephone: locataire.telephone,
    },
    montantPaye: paye,
    resteDu: reste,
    enRetard: estEnRetard(r, reste),
  };
}

function enrichirAppartement(a, db) {
  return { ...a, statut: statutAppartement(a, db.reservations) };
}

/* ------------------------------- Public -------------------------------- */

export async function appartementsPublics() {
  await attendre();
  const db = charger();
  // Vue publique : aucune donnée sur les locataires.
  return db.appartements
    .filter((a) => !a.archive)
    .map((a) => {
      const { statut } = enrichirAppartement(a, db);
      const j = aujourdhui();
      const actives = db.reservations
        .filter((r) => r.appartementId === a.id && ["confirmee", "en_attente"].includes(r.statut) && r.dateFin > j)
        .sort((x, y) => x.dateDebut.localeCompare(y.dateDebut));
      // Occupé : libre à la fin du séjour en cours. Réservé : libre jusqu'à la prochaine arrivée.
      const enCours = actives.find((r) => r.dateDebut <= j);
      const prochaine = actives.find((r) => r.dateDebut > j);
      return {
        id: a.id,
        nom: a.nom,
        type: a.type,
        quartier: a.quartier,
        ville: a.ville,
        chambres: a.chambres,
        surface: a.surface,
        capacite: a.capacite,
        tarif: a.tarif,
        periodicite: a.periodicite,
        description: a.description,
        equipements: a.equipements,
        photo: a.photo,
        statut,
        disponibleLe: statut === "occupe" ? enCours?.dateFin ?? null : null,
        prochaineArrivee: prochaine?.dateDebut ?? null,
        caution: a.caution,
        // Périodes déjà prises (dates seulement) : le visiteur voit ce qui n'est pas réservable.
        periodesIndisponibles: actives.map((r) => ({ debut: r.dateDebut, fin: r.dateFin })),
      };
    });
}

/**
 * Demande de réservation envoyée par un visiteur depuis la page d'accueil.
 * Crée la fiche locataire si l'e-mail est inconnu, puis une réservation « en attente »
 * que le propriétaire confirmera ou refusera.
 */
export async function demanderReservation(donnees) {
  await attendre(600);
  const db = charger();
  const erreur = (erreurs) => {
    throw new ErreurApi("Certains champs sont invalides.", { statut: 422, erreurs });
  };

  const appartement = db.appartements.find((a) => a.id === donnees.appartementId && !a.archive);
  if (!appartement) introuvable("Appartement");
  if (donnees.dateDebut < aujourdhui()) erreur({ dateDebut: "La date d'arrivée ne peut pas être passée." });
  if (donnees.dateFin <= donnees.dateDebut) erreur({ dateFin: "Le départ doit être après l'arrivée." });
  if (donnees.nombreVoyageurs > appartement.capacite) {
    erreur({ nombreVoyageurs: `Ce logement accueille ${appartement.capacite} personnes au maximum.` });
  }
  const conflit = db.reservations.some(
    (r) =>
      r.appartementId === appartement.id &&
      ["confirmee", "en_attente"].includes(r.statut) &&
      chevauche(donnees.dateDebut, donnees.dateFin, r.dateDebut, r.dateFin)
  );
  // Message volontairement vague : un visiteur ne doit rien apprendre des autres réservations.
  if (conflit) erreur({ dateDebut: "Le logement n'est pas disponible à ces dates. Choisissez une autre période." });

  const email = donnees.email.trim().toLowerCase();
  let locataire = db.locataires.find((l) => l.email.toLowerCase() === email);
  if (!locataire) {
    locataire = {
      id: prochainId(db.locataires),
      prenom: donnees.prenom.trim(),
      nom: donnees.nom.trim(),
      email,
      telephone: donnees.telephone.trim(),
      profession: "",
      pieceIdentite: "",
      adresse: "",
      notes: "Fiche créée par une demande de réservation en ligne.",
      creeLe: aujourdhui(),
      acces: null,
    };
    db.locataires.push(locataire);
  }

  const calcul = calculerMontant(appartement, donnees.dateDebut, donnees.dateFin);
  const id = prochainId(db.reservations);
  const message = donnees.message?.trim();
  db.reservations.push({
    id,
    reference: numero("RES", id),
    appartementId: appartement.id,
    locataireId: locataire.id,
    dateDebut: donnees.dateDebut,
    dateFin: donnees.dateFin,
    nombreVoyageurs: donnees.nombreVoyageurs,
    statut: "en_attente",
    origine: "site",
    montantLoyer: calcul.loyer,
    caution: calcul.caution,
    montantTotal: calcul.total,
    dateEcheance: donnees.dateDebut,
    creeLe: aujourdhui(),
    motifAnnulation: "",
    contrat: null,
    notes: message ? `Message du demandeur : ${message}` : "",
  });
  sauver();
  return { reference: numero("RES", id), montantTotal: calcul.total };
}

/* ---------------------------- Appartements ----------------------------- */

export async function listerAppartements() {
  await attendre();
  const db = charger();
  return copie(db.appartements.map((a) => enrichirAppartement(a, db)));
}

export async function enregistrerAppartement(donnees) {
  await attendre();
  const db = charger();
  const doublon = db.appartements.find(
    (a) => a.reference.toLowerCase() === donnees.reference.trim().toLowerCase() && a.id !== donnees.id
  );
  if (doublon) {
    throw new ErreurApi("Certains champs sont invalides.", {
      statut: 422,
      erreurs: { reference: "Cette référence est déjà utilisée par un autre appartement." },
    });
  }
  if (donnees.id) {
    const i = db.appartements.findIndex((a) => a.id === donnees.id);
    if (i < 0) introuvable("Appartement");
    db.appartements[i] = { ...db.appartements[i], ...donnees };
    sauver();
    return copie(enrichirAppartement(db.appartements[i], db));
  }
  const nouveau = { ...donnees, id: prochainId(db.appartements), archive: false };
  db.appartements.push(nouveau);
  sauver();
  return copie(enrichirAppartement(nouveau, db));
}

export async function archiverAppartement(id, archive = true) {
  await attendre();
  const db = charger();
  const a = db.appartements.find((x) => x.id === id) || introuvable("Appartement");
  if (archive) {
    const encours = db.reservations.some(
      (r) => r.appartementId === id && ["confirmee", "en_attente"].includes(r.statut) && r.dateFin > aujourdhui()
    );
    if (encours) {
      throw new ErreurApi(
        "Impossible d'archiver : cet appartement a une réservation en cours ou à venir.",
        { statut: 409 }
      );
    }
  }
  a.archive = archive;
  sauver();
  return copie(enrichirAppartement(a, db));
}

/* ------------------------------ Locataires ----------------------------- */

function enrichirLocataire(l, db) {
  const resas = db.reservations.filter((r) => r.locataireId === l.id).map((r) => enrichirReservation(r, db));
  return {
    ...l,
    nomComplet: `${l.prenom} ${l.nom}`,
    nombreReservations: resas.length,
    resteDu: resas.reduce((s, r) => s + r.resteDu, 0),
    enCours: resas.some((r) => r.statut === "confirmee" && r.dateDebut <= aujourdhui() && aujourdhui() < r.dateFin),
  };
}

export async function listerLocataires() {
  await attendre();
  const db = charger();
  return copie(db.locataires.map((l) => enrichirLocataire(l, db)));
}

export async function ficheLocataire(id) {
  await attendre();
  const db = charger();
  const l = db.locataires.find((x) => x.id === id) || introuvable("Locataire");
  const reservations = db.reservations
    .filter((r) => r.locataireId === id)
    .map((r) => enrichirReservation(r, db))
    .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut));
  const ids = reservations.map((r) => r.id);
  const paiements = db.paiements
    .filter((p) => ids.includes(p.reservationId))
    .map((p) => ({ ...p, reservationReference: reservations.find((r) => r.id === p.reservationId)?.reference }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return copie({ ...enrichirLocataire(l, db), reservations, paiements });
}

export async function enregistrerLocataire(donnees) {
  await attendre();
  const db = charger();
  const email = donnees.email.trim().toLowerCase();
  if (db.locataires.some((l) => l.email.toLowerCase() === email && l.id !== donnees.id)) {
    throw new ErreurApi("Certains champs sont invalides.", {
      statut: 422,
      erreurs: { email: "Un locataire utilise déjà cette adresse e-mail." },
    });
  }
  if (donnees.id) {
    const i = db.locataires.findIndex((l) => l.id === donnees.id);
    if (i < 0) introuvable("Locataire");
    db.locataires[i] = { ...db.locataires[i], ...donnees, email };
    sauver();
    return copie(enrichirLocataire(db.locataires[i], db));
  }
  const nouveau = { ...donnees, email, id: prochainId(db.locataires), creeLe: aujourdhui(), acces: null };
  db.locataires.push(nouveau);
  sauver();
  return copie(enrichirLocataire(nouveau, db));
}

export async function creerAccesLocataire(id) {
  await attendre(700);
  const db = charger();
  const l = db.locataires.find((x) => x.id === id) || introuvable("Locataire");
  if (l.acces?.actif) {
    throw new ErreurApi("Ce locataire dispose déjà d'un accès.", { statut: 409 });
  }
  l.acces = { actif: true, identifiant: l.email, creeLe: aujourdhui() };
  sauver();
  // Laravel enverra l'e-mail d'invitation ; la démo affiche un mot de passe provisoire.
  const motDePasseProvisoire = Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Math.floor(1000 + Math.random() * 9000);
  return { acces: copie(l.acces), motDePasseProvisoire };
}

/* ----------------------------- Réservations ---------------------------- */

export async function listerReservations() {
  await attendre();
  const db = charger();
  return copie(
    db.reservations.map((r) => enrichirReservation(r, db)).sort((a, b) => b.dateDebut.localeCompare(a.dateDebut))
  );
}

function verifierDisponibilite(db, { appartementId, dateDebut, dateFin, id }) {
  const conflit = db.reservations.find(
    (r) =>
      r.id !== id &&
      r.appartementId === appartementId &&
      ["confirmee", "en_attente"].includes(r.statut) &&
      chevauche(dateDebut, dateFin, r.dateDebut, r.dateFin)
  );
  if (conflit) {
    throw new ErreurApi("Certains champs sont invalides.", {
      statut: 422,
      erreurs: {
        dateDebut: `L'appartement est déjà réservé sur cette période (${conflit.reference}).`,
      },
    });
  }
}

export async function enregistrerReservation(donnees) {
  await attendre();
  const db = charger();
  const appartement = db.appartements.find((a) => a.id === donnees.appartementId) || introuvable("Appartement");
  if (appartement.archive) {
    throw new ErreurApi("Cet appartement est archivé.", {
      statut: 422,
      erreurs: { appartementId: "Cet appartement est archivé et ne peut plus être réservé." },
    });
  }
  if (!db.locataires.some((l) => l.id === donnees.locataireId)) introuvable("Locataire");
  verifierDisponibilite(db, donnees);
  const calcul = calculerMontant(appartement, donnees.dateDebut, donnees.dateFin);
  const champs = {
    appartementId: donnees.appartementId,
    locataireId: donnees.locataireId,
    dateDebut: donnees.dateDebut,
    dateFin: donnees.dateFin,
    nombreVoyageurs: donnees.nombreVoyageurs,
    notes: donnees.notes || "",
    montantLoyer: calcul.loyer,
    caution: calcul.caution,
    montantTotal: calcul.total,
    dateEcheance: donnees.dateDebut,
  };
  if (donnees.id) {
    const r = db.reservations.find((x) => x.id === donnees.id) || introuvable("Réservation");
    Object.assign(r, champs);
    sauver();
    return copie(enrichirReservation(r, db));
  }
  const id = prochainId(db.reservations);
  const nouvelle = {
    ...champs,
    id,
    reference: numero("RES", id),
    statut: "en_attente",
    creeLe: aujourdhui(),
    motifAnnulation: "",
    contrat: null,
  };
  db.reservations.push(nouvelle);
  sauver();
  return copie(enrichirReservation(nouvelle, db));
}

export async function confirmerReservation(id) {
  await attendre();
  const db = charger();
  const r = db.reservations.find((x) => x.id === id) || introuvable("Réservation");
  if (r.statut !== "en_attente") {
    throw new ErreurApi("Seule une réservation en attente peut être confirmée.", { statut: 409 });
  }
  r.statut = "confirmee";
  r.contrat = { numero: numero("CTR", id), genereLe: aujourdhui() };
  sauver();
  return copie(enrichirReservation(r, db));
}

export async function annulerReservation(id, motif = "") {
  await attendre();
  const db = charger();
  const r = db.reservations.find((x) => x.id === id) || introuvable("Réservation");
  if (!["en_attente", "confirmee"].includes(r.statut)) {
    throw new ErreurApi("Cette réservation ne peut plus être annulée.", { statut: 409 });
  }
  r.statut = "annulee";
  r.motifAnnulation = motif;
  sauver();
  return copie(enrichirReservation(r, db));
}

/* ------------------------------ Paiements ------------------------------ */

export async function listerPaiements() {
  await attendre();
  const db = charger();
  return copie(
    db.paiements
      .map((p) => ({ ...p, reservation: enrichirReservation(db.reservations.find((r) => r.id === p.reservationId), db) }))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  );
}

export async function enregistrerPaiement(donnees) {
  await attendre();
  const db = charger();
  const r = db.reservations.find((x) => x.id === donnees.reservationId) || introuvable("Réservation");
  const { resteDu } = enrichirReservation(r, db);
  if (r.statut === "annulee") {
    throw new ErreurApi("Impossible d'encaisser un paiement sur une réservation annulée.", { statut: 422 });
  }
  if (Number(donnees.montant) > resteDu) {
    throw new ErreurApi("Certains champs sont invalides.", {
      statut: 422,
      erreurs: { montant: `Le montant dépasse le reste dû (${resteDu}).` },
    });
  }
  const id = prochainId(db.paiements);
  const p = {
    id,
    reference: numero("PAY", id),
    reservationId: r.id,
    montant: Number(donnees.montant),
    date: donnees.date,
    mode: donnees.mode,
    referenceTransaction: donnees.referenceTransaction || "",
    quittance: { numero: numero("QUI", id) },
  };
  db.paiements.push(p);
  sauver();
  return copie({ ...p, reservation: enrichirReservation(r, db) });
}

export async function listerImpayes() {
  await attendre();
  const db = charger();
  return copie(
    db.reservations
      .map((r) => enrichirReservation(r, db))
      .filter((r) => r.enRetard)
      .map((r) => ({ ...r, joursRetard: joursDeRetard(r.dateEcheance) }))
      .sort((a, b) => b.joursRetard - a.joursRetard)
  );
}

/* --------------------------- Tableau de bord --------------------------- */

export async function tableauDeBord() {
  await attendre();
  const db = charger();
  const j = aujourdhui();
  const horizon = ajouterJours(j, 14); // arrivées et départs des 14 prochains jours
  const appartements = db.appartements.filter((a) => !a.archive).map((a) => enrichirAppartement(a, db));
  const reservations = db.reservations.map((r) => enrichirReservation(r, db));
  const impayes = reservations.filter((r) => r.enRetard);
  const moisCourant = j.slice(0, 7);
  return copie({
    compteurs: {
      libres: appartements.filter((a) => a.statut === "libre").length,
      reserves: appartements.filter((a) => a.statut === "reserve").length,
      occupes: appartements.filter((a) => a.statut === "occupe").length,
      total: appartements.length,
    },
    arrivees: reservations
      .filter((r) => ["confirmee", "en_attente"].includes(r.statut) && r.dateDebut >= j && r.dateDebut <= horizon)
      .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut)),
    departs: reservations
      .filter((r) => r.statut === "confirmee" && r.dateFin >= j && r.dateFin <= horizon)
      .sort((a, b) => a.dateFin.localeCompare(b.dateFin)),
    impayes: impayes.map((r) => ({ ...r, joursRetard: joursDeRetard(r.dateEcheance) })),
    totalImpayes: impayes.reduce((s, r) => s + r.resteDu, 0),
    encaisseMois: db.paiements.filter((p) => p.date.startsWith(moisCourant)).reduce((s, p) => s + p.montant, 0),
    enAttente: reservations.filter((r) => r.statut === "en_attente").length,
    appartements,
  });
}

/* --------------------------- Espace locataire -------------------------- */

export async function monEspace(locataireId) {
  await attendre();
  const db = charger();
  const l = db.locataires.find((x) => x.id === locataireId) || introuvable("Locataire");
  // Uniquement les données du locataire connecté.
  const reservations = db.reservations
    .filter((r) => r.locataireId === locataireId)
    .map((r) => enrichirReservation(r, db))
    .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut));
  const ids = reservations.map((r) => r.id);
  const paiements = db.paiements
    .filter((p) => ids.includes(p.reservationId))
    .map((p) => ({ ...p, reservation: reservations.find((r) => r.id === p.reservationId) }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return copie({
    locataire: { id: l.id, prenom: l.prenom, nom: l.nom, email: l.email, telephone: l.telephone, adresse: l.adresse, pieceIdentite: l.pieceIdentite },
    reservations,
    paiements,
  });
}
