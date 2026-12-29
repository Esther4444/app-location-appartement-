import { Suspense } from "react";
import GestionPaiements from "@/components/admin/paiements/GestionPaiements";
import { Chargement } from "@/components/ui/Chargement";

export const metadata = { title: "Paiements" };

export default function PagePaiements() {
  return (
    <Suspense fallback={<Chargement message="Chargement des paiements…" />}>
      <GestionPaiements />
    </Suspense>
  );
}
