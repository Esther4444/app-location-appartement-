import { API_URL, MODE_DEMO } from "@/lib/config";
import { UTILISATEURS_DEMO } from "@/lib/donnees-exemple";
import { ouvrirSession } from "@/lib/session-serveur";

const echec = (message, status, errors) => Response.json({ message, errors }, { status });

export async function POST(request) {
  const { identifiant = "", motDePasse = "" } = await request.json().catch(() => ({}));

  if (!identifiant.trim() || !motDePasse) {
    return echec("Saisissez votre identifiant et votre mot de passe.", 422);
  }

  if (MODE_DEMO) {
    const u = UTILISATEURS_DEMO.find(
      (x) => x.identifiant === identifiant.trim().toLowerCase() && x.motDePasse === motDePasse
    );
    if (!u) return echec("Identifiant ou mot de passe incorrect.", 401);
    const utilisateur = { id: u.id, nom: u.nom, role: u.role, locataireId: u.locataireId };
    await ouvrirSession(`demo-${u.id}`, utilisateur);
    return Response.json({ utilisateur });
  }

  // Laravel : POST /api/connexion → { jeton, utilisateur: { id, nom, role, locataireId? } }
  let reponse;
  try {
    reponse = await fetch(`${API_URL}/connexion`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ email: identifiant.trim(), password: motDePasse }),
      cache: "no-store",
    });
  } catch {
    return echec("Le serveur est momentanément indisponible. Réessayez dans quelques instants.", 503);
  }

  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    return echec(
      reponse.status === 401 || reponse.status === 422
        ? "Identifiant ou mot de passe incorrect."
        : donnees.message || "Connexion impossible.",
      reponse.status,
      donnees.errors
    );
  }

  await ouvrirSession(donnees.jeton, donnees.utilisateur);
  return Response.json({ utilisateur: donnees.utilisateur });
}
