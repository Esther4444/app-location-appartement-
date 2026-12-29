// Point d'entrée unique des données pour les pages.
// En mode démo, les fonctions utilisent les données d'exemple ;
// sinon elles appellent l'API Laravel via le relais Next.js /api/laravel/*.
import { MODE_DEMO } from "@/lib/config";
import * as demo from "./demo";
import { laravel, requete } from "./requete";

const choisir = (fnDemo, fnApi) => (MODE_DEMO ? fnDemo : fnApi);

/* Authentification (routes Next.js qui posent le cookie httpOnly) */
export const authApi = {
  connexion: (identifiant, motDePasse) =>
    requete("/api/auth/connexion", { methode: "POST", corps: { identifiant, motDePasse } }),
  deconnexion: () => requete("/api/auth/deconnexion", { methode: "POST" }),
  motDePasseOublie: (email) => requete("/api/auth/mot-de-passe-oublie", { methode: "POST", corps: { email } }),
  session: () => requete("/api/auth/session"),
};

/* Vue publique */
export const publicApi = {
  appartements: choisir(demo.appartementsPublics, () => laravel("appartements")),
  // Route publique (sans connexion) : Laravel doit la limiter en débit (throttle).
  demanderReservation: choisir(demo.demanderReservation, (d) =>
    laravel("demandes-reservation", { methode: "POST", corps: d })
  ),
};

export const tableauDeBordApi = {
  lire: choisir(demo.tableauDeBord, () => laravel("admin/tableau-de-bord")),
};

export const appartementsApi = {
  lister: choisir(demo.listerAppartements, () => laravel("admin/appartements")),
  enregistrer: choisir(demo.enregistrerAppartement, (a) =>
    a.id
      ? laravel(`admin/appartements/${a.id}`, { methode: "PUT", corps: a })
      : laravel("admin/appartements", { methode: "POST", corps: a })
  ),
  archiver: choisir(demo.archiverAppartement, (id, archive = true) =>
    laravel(`admin/appartements/${id}/${archive ? "archiver" : "restaurer"}`, { methode: "POST" })
  ),
};

export const locatairesApi = {
  lister: choisir(demo.listerLocataires, () => laravel("admin/locataires")),
  fiche: choisir(demo.ficheLocataire, (id) => laravel(`admin/locataires/${id}`)),
  enregistrer: choisir(demo.enregistrerLocataire, (l) =>
    l.id
      ? laravel(`admin/locataires/${l.id}`, { methode: "PUT", corps: l })
      : laravel("admin/locataires", { methode: "POST", corps: l })
  ),
  creerAcces: choisir(demo.creerAccesLocataire, (id) =>
    laravel(`admin/locataires/${id}/acces`, { methode: "POST" })
  ),
};

export const reservationsApi = {
  lister: choisir(demo.listerReservations, () => laravel("admin/reservations")),
  enregistrer: choisir(demo.enregistrerReservation, (r) =>
    r.id
      ? laravel(`admin/reservations/${r.id}`, { methode: "PUT", corps: r })
      : laravel("admin/reservations", { methode: "POST", corps: r })
  ),
  confirmer: choisir(demo.confirmerReservation, (id) =>
    laravel(`admin/reservations/${id}/confirmer`, { methode: "POST" })
  ),
  annuler: choisir(demo.annulerReservation, (id, motif) =>
    laravel(`admin/reservations/${id}/annuler`, { methode: "POST", corps: { motif } })
  ),
};

export const paiementsApi = {
  lister: choisir(demo.listerPaiements, () => laravel("admin/paiements")),
  enregistrer: choisir(demo.enregistrerPaiement, (p) => laravel("admin/paiements", { methode: "POST", corps: p })),
  impayes: choisir(demo.listerImpayes, () => laravel("admin/impayes")),
};

export const espaceLocataireApi = {
  // Côté Laravel, le locataire est déduit du jeton : l'identifiant n'est pas transmis.
  lire: choisir(demo.monEspace, async () => {
    const [reservations, quittances] = await Promise.all([
      laravel("mon-espace/reservations"),
      laravel("mon-espace/quittances"),
    ]);
    return { ...reservations, paiements: quittances };
  }),
};

export { reinitialiserDemo } from "./demo";
export { ErreurApi } from "./requete";
