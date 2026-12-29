import { Suspense } from "react";
import GestionReservations from "@/components/admin/reservations/GestionReservations";
import { Chargement } from "@/components/ui/Chargement";

export const metadata = { title: "Réservations" };

export default function PageReservations() {
  return (
    <Suspense fallback={<Chargement message="Chargement des réservations…" />}>
      <GestionReservations />
    </Suspense>
  );
}
