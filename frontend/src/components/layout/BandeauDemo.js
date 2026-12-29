"use client";

import { FlaskConical } from "lucide-react";
import { MODE_DEMO } from "@/lib/config";
import { reinitialiserDemo } from "@/services";
import { useConfirmation } from "@/components/ui/Confirmation";

/** Rappelle que les pages utilisent des données d'exemple tant que l'API n'est pas branchée. */
export default function BandeauDemo() {
  const confirmer = useConfirmation();
  if (!MODE_DEMO) return null;

  const reinitialiser = async () => {
    const ok = await confirmer({
      titre: "Réinitialiser les données d'exemple ?",
      message: "Toutes les modifications faites pendant la démonstration seront effacées.",
      libelleConfirmer: "Réinitialiser",
      danger: true,
    });
    if (ok) {
      reinitialiserDemo();
      window.location.reload();
    }
  };

  return (
    <div className="non-imprimable flex items-center justify-center gap-2 bg-accent-100 px-4 py-1.5 text-center text-xs font-medium text-accent-700">
      <FlaskConical className="size-3.5 shrink-0" aria-hidden />
      <span>Mode démonstration : données d&apos;exemple enregistrées dans ce navigateur.</span>
      <button onClick={reinitialiser} className="font-semibold underline underline-offset-2 hover:text-accent-600">
        Réinitialiser
      </button>
    </div>
  );
}
