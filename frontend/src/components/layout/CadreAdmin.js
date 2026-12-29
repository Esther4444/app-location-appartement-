"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertOctagon,
  Building2,
  CalendarDays,
  CalendarRange,
  LayoutDashboard,
  Users,
  Wallet,
  X,
} from "lucide-react";
import EnTete from "./EnTete";
import Logo from "./Logo";
import BandeauDemo from "./BandeauDemo";

const NAVIGATION = [
  { href: "/admin", libelle: "Tableau de bord", icone: LayoutDashboard, exact: true },
  { href: "/admin/appartements", libelle: "Appartements", icone: Building2 },
  { href: "/admin/calendrier", libelle: "Calendrier", icone: CalendarDays },
  { href: "/admin/reservations", libelle: "Réservations", icone: CalendarRange },
  { href: "/admin/locataires", libelle: "Locataires", icone: Users },
  { href: "/admin/paiements", libelle: "Paiements", icone: Wallet },
  { href: "/admin/impayes", libelle: "Impayés", icone: AlertOctagon },
];

function ListeNavigation({ chemin, onNaviguer }) {
  return (
    <nav aria-label="Espace propriétaire" className="flex flex-col gap-0.5">
      {NAVIGATION.map(({ href, libelle, icone: Icone, exact }) => {
        const actif = exact ? chemin === href : chemin === href || chemin.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNaviguer}
            aria-current={actif ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              actif ? "bg-brand-800 text-white shadow-sm shadow-brand-900/20" : "text-encre/70 hover:bg-sable-200/60 hover:text-encre"
            }`}
          >
            <Icone className={`size-[18px] ${actif ? "text-accent-300" : "text-encre/45 group-hover:text-encre/70"}`} aria-hidden />
            {libelle}
          </Link>
        );
      })}
    </nav>
  );
}

function NavigationActive(props) {
  return <ListeNavigation chemin={usePathname()} {...props} />;
}

/** Le chemin courant n'est connu qu'à l'exécution : le menu s'affiche d'abord sans élément actif. */
function Navigation(props) {
  return (
    <Suspense fallback={<ListeNavigation chemin="" {...props} />}>
      <NavigationActive {...props} />
    </Suspense>
  );
}

/** Structure commune de l'espace propriétaire : en-tête + menu latéral. */
export default function CadreAdmin({ children }) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col">
      <BandeauDemo />
      <EnTete onMenu={() => setMenuOuvert(true)} pleineLargeur />
      <div className="flex flex-1">
        {/* Menu latéral (ordinateur) */}
        <aside className="non-imprimable sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-sable-200/80 bg-sable-50 p-4 lg:block">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-encre/40">Gestion</p>
          <Navigation />
        </aside>

        {/* Menu tiroir (téléphone & tablette) */}
        {menuOuvert && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="absolute inset-0 bg-brand-950/40 animate-apparition" onClick={() => setMenuOuvert(false)} aria-hidden />
            <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-glisse flex-col bg-sable-50 p-4 shadow-flottant">
              <div className="mb-6 flex items-center justify-between">
                <Logo />
                <button onClick={() => setMenuOuvert(false)} className="rounded-lg p-2 text-encre/60 hover:bg-sable-200" aria-label="Fermer le menu">
                  <X className="size-5" />
                </button>
              </div>
              <Navigation onNaviguer={() => setMenuOuvert(false)} />
            </aside>
          </div>
        )}

        <main id="contenu" className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
