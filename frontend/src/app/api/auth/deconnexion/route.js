import { API_URL, MODE_DEMO } from "@/lib/config";
import { fermerSession, lireSession } from "@/lib/session-serveur";

export async function POST() {
  const { jeton } = await lireSession();
  if (!MODE_DEMO && jeton) {
    // Révoque le jeton côté Laravel ; on ferme la session même si l'appel échoue.
    await fetch(`${API_URL}/deconnexion`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `Bearer ${jeton}` },
      cache: "no-store",
    }).catch(() => {});
  }
  await fermerSession();
  return Response.json({ message: "Vous êtes déconnecté." });
}
