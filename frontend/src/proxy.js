// Oriente l'utilisateur selon son rôle avant l'affichage des pages protégées.
// C'est un confort d'interface : Laravel revérifie le rôle à chaque requête API.
import { NextResponse } from "next/server";

const COOKIE_SESSION = "domora_session";
const ZONES = [
  { prefixe: "/admin", role: "proprietaire" },
  { prefixe: "/mon-espace", role: "locataire" },
];
const ACCUEIL = { proprietaire: "/admin", locataire: "/mon-espace" };

function lireRole(request) {
  const brut = request.cookies.get(COOKIE_SESSION)?.value;
  if (!brut) return null;
  try {
    const binaire = atob(brut.replace(/-/g, "+").replace(/_/g, "/"));
    const json = new TextDecoder().decode(Uint8Array.from(binaire, (c) => c.charCodeAt(0)));
    return JSON.parse(json).role || null;
  } catch {
    return null;
  }
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const role = lireRole(request);

  if (pathname === "/connexion") {
    return role ? NextResponse.redirect(new URL(ACCUEIL[role] || "/", request.url)) : NextResponse.next();
  }

  const zone = ZONES.find((z) => pathname === z.prefixe || pathname.startsWith(`${z.prefixe}/`));
  if (!zone) return NextResponse.next();

  if (!role) {
    const url = new URL("/connexion", request.url);
    url.searchParams.set("suivant", pathname);
    return NextResponse.redirect(url);
  }
  if (role !== zone.role) {
    return NextResponse.redirect(new URL(ACCUEIL[role] || "/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/mon-espace/:path*", "/connexion"],
};
