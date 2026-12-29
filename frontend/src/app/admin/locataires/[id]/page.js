import { Suspense } from "react";
import FicheLocataire from "@/components/admin/locataires/FicheLocataire";
import { Chargement } from "@/components/ui/Chargement";

export const metadata = { title: "Fiche locataire" };

export default function PageFicheLocataire() {
  return (
    <Suspense fallback={<Chargement message="Chargement de la fiche…" />}>
      <FicheLocataire />
    </Suspense>
  );
}
