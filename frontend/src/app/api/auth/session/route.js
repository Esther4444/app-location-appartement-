import { lireSession } from "@/lib/session-serveur";

export async function GET() {
  const { utilisateur } = await lireSession();
  // 200 dans tous les cas : un visiteur non connecté n'est pas une erreur.
  return Response.json({ utilisateur: utilisateur || null });
}
