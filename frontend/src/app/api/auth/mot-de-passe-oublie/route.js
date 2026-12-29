import { API_URL, MODE_DEMO } from "@/lib/config";

// Réponse identique que le compte existe ou non (pas de fuite d'information).
const MESSAGE =
  "Si un compte correspond à cette adresse, vous recevrez un e-mail avec un lien pour choisir un nouveau mot de passe.";

export async function POST(request) {
  const { email = "" } = await request.json().catch(() => ({}));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
    return Response.json(
      { message: "Adresse e-mail invalide.", errors: { email: ["Saisissez une adresse e-mail valide."] } },
      { status: 422 }
    );
  }

  if (!MODE_DEMO) {
    const r = await fetch(`${API_URL}/mot-de-passe-oublie`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
      cache: "no-store",
    }).catch(() => null);
    if (!r) return Response.json({ message: "Le serveur est momentanément indisponible." }, { status: 503 });
    if (r.status === 429) return Response.json({ message: "Trop de demandes. Réessayez plus tard." }, { status: 429 });
  }

  return Response.json({ message: MESSAGE });
}
