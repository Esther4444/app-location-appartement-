// Client HTTP du navigateur. Toutes les requêtes passent par les routes Next.js
// (/api/auth/* et /api/laravel/*) qui ajoutent le jeton conservé en cookie httpOnly.

export class ErreurApi extends Error {
  constructor(message, { statut = 0, erreurs = {} } = {}) {
    super(message);
    this.name = "ErreurApi";
    this.statut = statut;
    // Erreurs par champ, au format { champ: "message" }
    this.erreurs = erreurs;
  }
}

const MESSAGES_STATUT = {
  401: "Votre session a expiré. Veuillez vous reconnecter.",
  403: "Vous n'avez pas accès à cette ressource.",
  404: "L'élément demandé est introuvable.",
  409: "Cette opération est en conflit avec des données existantes.",
  422: "Certains champs sont invalides. Vérifiez le formulaire.",
  429: "Trop de tentatives. Patientez quelques instants.",
  500: "Le serveur a rencontré une erreur. Réessayez plus tard.",
};

/** Transforme les erreurs Laravel { champ: ["msg"] } en { champ: "msg" }. */
function aplatirErreurs(errors = {}) {
  return Object.fromEntries(
    Object.entries(errors).map(([champ, msgs]) => [champ, Array.isArray(msgs) ? msgs[0] : msgs])
  );
}

export async function requete(chemin, { methode = "GET", corps, signal } = {}) {
  let reponse;
  try {
    reponse = await fetch(chemin, {
      method: methode,
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: corps !== undefined ? JSON.stringify(corps) : undefined,
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ErreurApi("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
  }

  const donnees = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    if (reponse.status === 401 && typeof window !== "undefined" && !chemin.includes("/auth/")) {
      // Rechargement complet volontaire : on repart d'un état propre après expiration de session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/connexion?expire=1&suivant=${encodeURIComponent(window.location.pathname)}`;
    }
    throw new ErreurApi(donnees?.message || MESSAGES_STATUT[reponse.status] || "Une erreur est survenue.", {
      statut: reponse.status,
      erreurs: aplatirErreurs(donnees?.errors),
    });
  }

  // Laravel API Resources enveloppent souvent la réponse dans { data: … }
  return donnees && typeof donnees === "object" && "data" in donnees ? donnees.data : donnees;
}

export const laravel = (chemin, options) => requete(`/api/laravel/${chemin.replace(/^\//, "")}`, options);
