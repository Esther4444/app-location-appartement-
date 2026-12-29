// Outils serveur pour la session : utilisés par les routes /api/auth/* et /api/laravel/*.
// Le jeton Sanctum est stocké dans un cookie httpOnly : le JavaScript de la page ne peut pas le lire.
import { cookies } from "next/headers";
import { COOKIE_JETON, COOKIE_SESSION } from "./config";

const OPTIONS_COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 8, // 8 heures
};

export function encoderSession(utilisateur) {
  return Buffer.from(JSON.stringify(utilisateur)).toString("base64url");
}

export function decoderSession(valeur) {
  try {
    return JSON.parse(Buffer.from(valeur, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export async function ouvrirSession(jeton, utilisateur) {
  const store = await cookies();
  store.set(COOKIE_JETON, jeton, OPTIONS_COOKIE);
  // Informations d'affichage et rôle (utilisé par proxy.js pour orienter l'utilisateur ;
  // Laravel revérifie toujours le rôle à chaque requête).
  store.set(
    COOKIE_SESSION,
    encoderSession({ id: utilisateur.id, nom: utilisateur.nom, role: utilisateur.role, locataireId: utilisateur.locataireId ?? null }),
    OPTIONS_COOKIE
  );
}

export async function fermerSession() {
  const store = await cookies();
  store.delete(COOKIE_JETON);
  store.delete(COOKIE_SESSION);
}

export async function lireSession() {
  const store = await cookies();
  const brut = store.get(COOKIE_SESSION)?.value;
  return {
    jeton: store.get(COOKIE_JETON)?.value || null,
    utilisateur: brut ? decoderSession(brut) : null,
  };
}
