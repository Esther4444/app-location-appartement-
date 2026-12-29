import { ArrowUpRight, CalendarCheck, Search, UserRound } from "lucide-react";
import EnTete from "@/components/layout/EnTete";
import PiedDePage from "@/components/layout/PiedDePage";
import CatalogueAppartements from "@/components/public/CatalogueAppartements";
import ChiffresCles from "@/components/public/ChiffresCles";

const PHOTO_ACCUEIL = "/images/accueil.jpg";

const ETAPES = [
  {
    icone: Search,
    titre: "Choisissez votre logement",
    texte: "Parcourez les appartements, leurs photos, leurs disponibilités et leurs tarifs. Aucun compte n'est nécessaire.",
  },
  {
    icone: CalendarCheck,
    titre: "Demandez une réservation",
    texte: "Envoyez votre demande depuis la fiche du logement. Nous vous répondons avec un contrat et le montant exact.",
  },
  {
    icone: UserRound,
    titre: "Retrouvez tout dans votre espace",
    texte: "Une fois la réservation confirmée, vous recevez vos identifiants : contrat, paiements et quittances en ligne.",
  },
];

export default function Accueil() {
  return (
    <>
      <EnTete liensPublics transparent />
      <main className="flex-1">
        {/* Grande photo d'accueil — garde ses couleurs d'origine (vert-gris foncé et ocre doré), à la demande du client */}
        <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#0b201e] text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PHOTO_ACCUEIL}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-20 size-full object-cover object-[65%_60%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_32_30/0.9)_0%,rgb(11_32_30/0.6)_45%,rgb(11_32_30/0.08)_100%),linear-gradient(0deg,rgb(11_32_30/0.8)_0%,transparent_35%)]"
          />

          <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-10 pt-32 sm:px-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-md bg-[#eab657] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0b201e]">
              <span className="size-1.5 rounded-full bg-[#0b201e]" aria-hidden /> Appartements meublés · Libreville
            </p>

            <h1 className="mt-6 max-w-3xl font-display text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Votre chez‑vous,
              <br />
              <span className="italic text-[#eab657]">le temps</span> qu’il faut.
            </h1>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#appartements"
                className="group inline-flex h-14 items-center gap-4 rounded-xl bg-[#eab657] pl-6 pr-2 text-base font-semibold text-[#0b201e] transition-colors hover:bg-[#f2d28f]"
              >
                Voir les appartements
                <span className="grid size-10 place-items-center rounded-lg bg-[#0b201e] text-[#f2d28f] transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="size-5" aria-hidden />
                </span>
              </a>
              <a
                href="/connexion"
                className="inline-flex h-14 items-center rounded-xl px-6 text-base font-semibold text-white ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10"
              >
                Accéder à mon espace
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
            <ChiffresCles />
          </div>
        </section>

        {/* Comment ça marche */}
        <section id="fonctionnement" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="inline-flex w-fit items-center gap-2 rounded-md bg-accent-300 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-950">
                <span className="size-1.5 rounded-full bg-brand-950" aria-hidden /> Comment ça marche
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
                Réserver en <span className="italic text-accent-500">trois étapes</span>
              </h2>
            </div>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {ETAPES.map(({ icone: Icone, titre, texte }, i) => (
                <li
                  key={titre}
                  className="relative rounded-3xl bg-white p-7 ring-1 ring-sable-200 transition hover:-translate-y-0.5 hover:shadow-flottant hover:ring-accent-300"
                >
                  <span className="absolute right-6 top-5 font-display text-5xl font-semibold text-accent-200" aria-hidden>
                    {i + 1}
                  </span>
                  <span className="grid size-12 place-items-center rounded-xl bg-brand-950 text-accent-300">
                    <Icone className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{titre}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-encre/65">{texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <CatalogueAppartements />
      </main>
      <PiedDePage />
    </>
  );
}
