// Relais vers l'API Laravel : ajoute le jeton Sanctum (lu dans le cookie httpOnly)
// à chaque requête. Laravel vérifie le rôle et applique les règles de gestion.
import { API_URL } from "@/lib/config";
import { fermerSession, lireSession } from "@/lib/session-serveur";

async function relayer(request, { params }) {
  const { chemin } = await params;
  const { jeton } = await lireSession();
  const recherche = new URL(request.url).search;

  const entetes = { Accept: "application/json" };
  if (jeton) entetes.Authorization = `Bearer ${jeton}`;
  const avecCorps = !["GET", "HEAD"].includes(request.method);
  if (avecCorps) entetes["Content-Type"] = request.headers.get("content-type") || "application/json";

  let reponse;
  try {
    reponse = await fetch(`${API_URL}/${chemin.map(encodeURIComponent).join("/")}${recherche}`, {
      method: request.method,
      headers: entetes,
      body: avecCorps ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    return Response.json({ message: "L'API est momentanément indisponible." }, { status: 503 });
  }

  if (reponse.status === 401) await fermerSession();

  return new Response(reponse.body, {
    status: reponse.status,
    headers: { "Content-Type": reponse.headers.get("content-type") || "application/json" },
  });
}

export { relayer as GET, relayer as POST, relayer as PUT, relayer as PATCH, relayer as DELETE };
