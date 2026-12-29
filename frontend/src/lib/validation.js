// Petites règles de validation avec des messages clairs en français.
// Chaque règle renvoie un message d'erreur, ou null si la valeur est correcte.

const vide = (v) => v === undefined || v === null || String(v).trim() === "";

export const regles = {
  requis: (message = "Ce champ est obligatoire.") => (v) => (vide(v) ? message : null),

  email: (message = "Saisissez une adresse e-mail valide (ex. nom@domaine.fr).") => (v) =>
    vide(v) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()) ? null : message,

  telephone: (message = "Saisissez un numéro de téléphone valide.") => (v) =>
    vide(v) || /^\+?[0-9\s().-]{8,20}$/.test(String(v).trim()) ? null : message,

  min: (n, message) => (v) =>
    vide(v) || Number(v) >= n ? null : message || `La valeur doit être supérieure ou égale à ${n}.`,

  positif: (message = "Saisissez un montant supérieur à zéro.") => (v) =>
    vide(v) || Number(v) > 0 ? null : message,

  entier: (message = "Saisissez un nombre entier.") => (v) =>
    vide(v) || Number.isInteger(Number(v)) ? null : message,

  longueurMin: (n, message) => (v) =>
    vide(v) || String(v).trim().length >= n
      ? null
      : message || `Saisissez au moins ${n} caractères.`,

  max: (n, message) => (v) =>
    vide(v) || Number(v) <= n ? null : message || `La valeur ne doit pas dépasser ${n}.`,
};

/**
 * Valide un objet de valeurs selon un schéma { champ: [regle, regle…] }.
 * Le schéma peut aussi contenir des règles croisées : (valeurs) => ({ champ: message }).
 */
export function valider(valeurs, schema, croisees = []) {
  const erreurs = {};
  for (const [champ, liste] of Object.entries(schema)) {
    for (const regle of liste) {
      const message = regle(valeurs[champ], valeurs);
      if (message) {
        erreurs[champ] = message;
        break;
      }
    }
  }
  for (const regle of croisees) {
    Object.entries(regle(valeurs) || {}).forEach(([champ, message]) => {
      if (message && !erreurs[champ]) erreurs[champ] = message;
    });
  }
  return erreurs;
}
