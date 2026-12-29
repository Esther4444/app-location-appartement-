"use client";

import { BlocErreur } from "@/components/ui/Chargement";

export default function Erreur({ error, reset }) {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-20">
      <BlocErreur message={error?.message || "Une erreur inattendue est survenue."} onReessayer={reset} />
    </main>
  );
}
