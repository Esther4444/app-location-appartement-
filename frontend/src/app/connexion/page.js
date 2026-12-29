import { Suspense } from "react";
import Logo from "@/components/layout/Logo";
import FormulaireConnexion from "@/components/auth/FormulaireConnexion";
import { Chargement } from "@/components/ui/Chargement";

export const metadata = { title: "Connexion" };

export default function PageConnexion() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <Suspense fallback={<Chargement />}>
            <FormulaireConnexion />
          </Suspense>
        </div>
        <p className="text-center text-xs text-encre/45">Connexion sécurisée · vos données restent confidentielles</p>
      </div>

      <div className="relative hidden overflow-hidden bg-brand-900 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/connexion.png"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        {/* Photo en couleurs d'origine, voile vert foncé en bas pour la lisibilité du texte */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/45 to-brand-950/5" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="font-display text-4xl font-semibold leading-tight">
            Gérez vos locations
            <br />
            <span className="italic text-accent-300">en toute sérénité.</span>
          </p>
          <p className="mt-4 max-w-md text-brand-100/80">
            Disponibilités, réservations, contrats, paiements et quittances réunis au même endroit.
          </p>
        </div>
      </div>
    </main>
  );
}
