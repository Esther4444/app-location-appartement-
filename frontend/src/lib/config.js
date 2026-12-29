// Configuration centrale du frontend.
// Les variables NEXT_PUBLIC_* sont lisibles côté navigateur ; API_URL reste côté serveur.

export const APP_NOM = "Les Résidences B&B";

// true : les pages utilisent les données d'exemple (tant que l'API Laravel n'est pas prête).
// false : toutes les requêtes passent par /api/laravel/* qui relaie vers Laravel.
export const MODE_DEMO = process.env.NEXT_PUBLIC_MODE_DEMO !== "false";

// Adresse de l'API Laravel (utilisée uniquement côté serveur Next.js).
export const API_URL = process.env.API_URL || "http://localhost:8000/api";

// Devise d'affichage des montants (ex. XAF, XOF, EUR, CDF, MAD…). XAF = franc CFA d'Afrique centrale (Gabon).
export const DEVISE = process.env.NEXT_PUBLIC_DEVISE || "XAF";
// Libellé court affiché dans les formulaires.
export const SYMBOLE_DEVISE = { XAF: "FCFA", XOF: "FCFA", EUR: "€" }[DEVISE] || DEVISE;

// Coordonnées du bailleur imprimées sur les contrats et quittances
// (à terme fournies par l'API Laravel).
export const BAILLEUR = {
  nom: "Les Résidences B&B",
  adresse: "Quartier Louis, Libreville, Gabon",
  email: "contact@domora.ga",
  telephone: "+241 077 00 00 00",
  // Numéro WhatsApp au format international, chiffres seulement (utilisé pour le lien wa.me).
  whatsapp: "24107700000",
  horaires: "Lundi – samedi, 8 h – 19 h",
  ville: "Libreville",
};

export const COOKIE_JETON = "domora_jeton";
export const COOKIE_SESSION = "domora_session";

export const ROLES = {
  PROPRIETAIRE: "proprietaire",
  LOCATAIRE: "locataire",
};

export const ACCUEIL_PAR_ROLE = {
  proprietaire: "/admin",
  locataire: "/mon-espace",
};
