"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Menu, UserRound } from "lucide-react";
import Logo from "./Logo";
import Button from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Elements";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/hooks/useSession";
import { authApi } from "@/services";
import { ACCUEIL_PAR_ROLE } from "@/lib/config";

const LIBELLE_ROLE = { proprietaire: "Propriétaire", locataire: "Locataire" };

function MenuUtilisateur({ utilisateur, clair = false }) {
  const [ouvert, setOuvert] = useState(false);
  const [sortie, setSortie] = useState(false);
  const ref = useRef(null);
  const toast = useToast();

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e) => !ref.current?.contains(e.target) && setOuvert(false);
    const echap = (e) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("mousedown", fermer);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", fermer);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  const deconnecter = async () => {
    setSortie(true);
    try {
      await authApi.deconnexion();
      // Navigation complète : vide le cache du routeur (aucune donnée privée ne reste en mémoire).
      window.location.replace("/connexion");
    } catch (e) {
      toast.erreur(e.message);
      setSortie(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-haspopup="menu"
        className={`flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 ${clair ? "text-white hover:bg-white/10" : "hover:bg-sable-100"}`}
      >
        <Avatar nom={utilisateur.nom} />
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-semibold leading-tight">{utilisateur.nom}</span>
          <span className={`block text-xs ${clair ? "text-white/70" : "text-encre/55"}`}>{LIBELLE_ROLE[utilisateur.role]}</span>
        </span>
        <ChevronDown className={`size-4 ${clair ? "text-white/70" : "text-encre/50"}`} aria-hidden />
      </button>
      {ouvert && (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-60 animate-apparition rounded-2xl bg-white p-1.5 shadow-flottant ring-1 ring-sable-200">
          <div className="px-3 py-2.5 sm:hidden">
            <p className="text-sm font-semibold">{utilisateur.nom}</p>
            <p className="text-xs text-encre/55">{LIBELLE_ROLE[utilisateur.role]}</p>
          </div>
          <a
            role="menuitem"
            href={ACCUEIL_PAR_ROLE[utilisateur.role]}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-sable-100"
          >
            <LayoutDashboard className="size-4 text-encre/50" /> Mon espace
          </a>
          <button
            role="menuitem"
            onClick={deconnecter}
            disabled={sortie}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <LogOut className="size-4" /> {sortie ? "Déconnexion…" : "Se déconnecter"}
          </button>
        </div>
      )}
    </div>
  );
}

/** Vrai tant que la page n'a pas défilé au-delà de `seuil` pixels. */
function useEnHautDePage(actif, seuil = 40) {
  const [enHaut, setEnHaut] = useState(true);
  useEffect(() => {
    if (!actif) return;
    const verifier = () => setEnHaut(window.scrollY < seuil);
    verifier();
    window.addEventListener("scroll", verifier, { passive: true });
    return () => window.removeEventListener("scroll", verifier);
  }, [actif, seuil]);
  return actif && enHaut;
}

/**
 * En-tête unique, utilisé sur toutes les pages (public, propriétaire, locataire).
 * `transparent` : posé sur la photo de l'accueil, il redevient blanc dès que l'on fait défiler.
 */
export default function EnTete({ onMenu, liensPublics = false, pleineLargeur = false, transparent = false }) {
  const { utilisateur, chargement } = useSession();
  const clair = useEnHautDePage(transparent);

  return (
    <header
      className={`non-imprimable top-0 z-30 transition-colors duration-300 ${transparent ? "fixed inset-x-0" : "sticky"} ${
        clair ? "border-b border-transparent bg-transparent" : "border-b border-sable-200/80 bg-white/85 backdrop-blur-md"
      }`}
    >
      <div className={`mx-auto flex h-16 items-center gap-3 px-4 sm:px-6 ${pleineLargeur ? "" : "max-w-7xl"}`}>
        {onMenu && (
          <button
            onClick={onMenu}
            className="-ml-1.5 rounded-lg p-2 text-encre/70 hover:bg-sable-100 lg:hidden"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-5" />
          </button>
        )}
        <Logo clair={clair} avecNom={false} />

        {liensPublics && (
          <nav aria-label="Navigation principale" className="ml-8 hidden items-center gap-1 md:flex">
            {[
              ["#appartements", "Appartements"],
              ["#fonctionnement", "Comment ça marche"],
              ["#tarifs", "Tarifs"],
              ["#contact", "Contact"],
            ].map(([href, libelle]) => (
              <a key={href} href={href} className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  clair ? "text-white/85 hover:bg-white/10 hover:text-white" : "text-encre/70 hover:bg-sable-100 hover:text-encre"
                }`}>
                {libelle}
              </a>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {chargement ? (
            <div className={`h-9 w-28 animate-pulse rounded-xl ${clair ? "bg-white/15" : "bg-sable-100"}`} aria-hidden />
          ) : utilisateur ? (
            <MenuUtilisateur utilisateur={utilisateur} clair={clair} />
          ) : (
            <Button
              href="/connexion"
              variante="secondaire"
              icone={liensPublics ? UserRound : LogIn}
              className={clair ? "bg-white/10! text-white! ring-white/40! backdrop-blur hover:bg-white/20!" : ""}
            >
              Se connecter
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
