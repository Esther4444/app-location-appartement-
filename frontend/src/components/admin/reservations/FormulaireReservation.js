"use client";

import { AlertTriangle, Calculator } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, ResumeErreurs, Select, Textarea } from "@/components/ui/Champ";
import { useFormulaire } from "@/hooks/useFormulaire";
import { regles } from "@/lib/validation";
import { aujourdhui, calculerMontant, chevauche } from "@/lib/calculs";
import { montant, periode } from "@/lib/format";

export default function FormulaireReservation({ reservation, appartements, locataires, reservations, onFermer, onEnregistrer }) {
  const edition = !!reservation?.id;
  const actifs = appartements.filter((a) => !a.archive);

  const f = useFormulaire(
    {
      appartementId: "",
      locataireId: "",
      dateDebut: "",
      dateFin: "",
      nombreVoyageurs: 1,
      notes: "",
      ...reservation,
    },
    {
      appartementId: [regles.requis("Choisissez un appartement.")],
      locataireId: [regles.requis("Choisissez un locataire.")],
      dateDebut: [regles.requis("Indiquez la date d'arrivée.")],
      dateFin: [regles.requis("Indiquez la date de départ.")],
      nombreVoyageurs: [regles.requis("Indiquez le nombre d'occupants."), regles.entier(), regles.min(1, "Au moins 1 occupant.")],
    },
    [
      (v) => ({
        dateFin: v.dateDebut && v.dateFin && v.dateFin <= v.dateDebut ? "La date de départ doit être après la date d'arrivée." : null,
        dateDebut: !edition && v.dateDebut && v.dateDebut < aujourdhui() ? "La date d'arrivée ne peut pas être dans le passé." : null,
      }),
      (v) => {
        const a = appartements.find((x) => x.id === Number(v.appartementId));
        return a && Number(v.nombreVoyageurs) > a.capacite
          ? { nombreVoyageurs: `Cet appartement accueille ${a.capacite} personne(s) au maximum.` }
          : {};
      },
    ]
  );

  const appartement = appartements.find((a) => a.id === Number(f.valeurs.appartementId));
  const datesValides = f.valeurs.dateDebut && f.valeurs.dateFin && f.valeurs.dateFin > f.valeurs.dateDebut;
  const calcul = appartement && datesValides ? calculerMontant(appartement, f.valeurs.dateDebut, f.valeurs.dateFin) : null;

  // Aperçu des conflits : Laravel refera la vérification à l'enregistrement.
  const conflit =
    appartement && datesValides
      ? reservations.find(
          (r) =>
            r.id !== reservation?.id &&
            r.appartementId === appartement.id &&
            ["confirmee", "en_attente"].includes(r.statut) &&
            chevauche(f.valeurs.dateDebut, f.valeurs.dateFin, r.dateDebut, r.dateFin)
        )
      : null;

  const enregistrer = f.soumettre((v) =>
    onEnregistrer({
      id: v.id,
      appartementId: Number(v.appartementId),
      locataireId: Number(v.locataireId),
      dateDebut: v.dateDebut,
      dateFin: v.dateFin,
      nombreVoyageurs: Number(v.nombreVoyageurs),
      notes: v.notes,
    })
  );

  return (
    <Modal
      ouvert
      onFermer={onFermer}
      fermable={!f.envoi}
      taille="lg"
      titre={edition ? `Modifier ${reservation.reference}` : "Nouvelle réservation"}
      description="Le montant est calculé automatiquement selon le tarif de l'appartement."
      pied={
        <>
          <Button variante="secondaire" onClick={onFermer} disabled={f.envoi}>Annuler</Button>
          <Button type="submit" form="form-reservation" chargement={f.envoi} disabled={!!conflit}>
            {f.envoi ? "Enregistrement…" : edition ? "Enregistrer" : "Créer la réservation"}
          </Button>
        </>
      }
    >
      <form id="form-reservation" onSubmit={enregistrer} noValidate className="grid gap-6 md:grid-cols-[1fr_260px]">
        <div className="space-y-4">
          <ResumeErreurs message={f.erreurGlobale} />
          <Select label="Appartement" requis {...f.champ("appartementId")}>
            <option value="">Choisir un appartement…</option>
            {actifs.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nom} — {montant(a.tarif)} / {a.periodicite} ({a.capacite} pers.)
              </option>
            ))}
          </Select>
          <Select label="Locataire" requis {...f.champ("locataireId")}>
            <option value="">Choisir un locataire…</option>
            {[...locataires].sort((a, b) => a.nom.localeCompare(b.nom)).map((l) => (
              <option key={l.id} value={l.id}>{l.nom} {l.prenom} — {l.email}</option>
            ))}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Arrivée" type="date" requis min={edition ? undefined : aujourdhui()} {...f.champ("dateDebut")} />
            <Input label="Départ" type="date" requis min={f.valeurs.dateDebut || undefined} {...f.champ("dateFin")} />
          </div>
          <Input label="Nombre d'occupants" type="number" min="1" inputMode="numeric" requis className="sm:w-1/2" {...f.champ("nombreVoyageurs", { type: "nombre" })} />
          <Textarea label="Notes" rows={2} placeholder="Heure d'arrivée, demandes particulières…" {...f.champ("notes")} />
        </div>

        <aside className="h-fit rounded-2xl bg-brand-900 p-5 text-white md:sticky md:top-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-100">
            <Calculator className="size-4 text-accent-300" aria-hidden /> Calcul du montant
          </p>
          {calcul ? (
            <dl className="mt-4 space-y-2 text-sm" aria-live="polite">
              <div className="text-brand-100/80">{periode(f.valeurs.dateDebut, f.valeurs.dateFin)}</div>
              <div className="flex justify-between gap-3 border-t border-white/10 pt-2">
                <dt className="text-brand-100/80">{calcul.unites} {calcul.libelleUnite} × {montant(appartement.tarif)}</dt>
                <dd className="tabular-nums">{montant(calcul.loyer)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-brand-100/80">Caution</dt>
                <dd className="tabular-nums">{montant(calcul.caution)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-white/10 pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-2xl font-semibold tabular-nums text-accent-300">{montant(calcul.total)}</dd>
              </div>
              {appartement.periodicite === "mois" && (
                <p className="pt-1 text-xs text-brand-100/60">Facturation par mois entamé ({calcul.nuits} nuits).</p>
              )}
            </dl>
          ) : (
            <p className="mt-4 text-sm text-brand-100/70">Choisissez un appartement et des dates pour voir le montant.</p>
          )}
          {conflit && (
            <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-red-500/15 p-3 text-sm text-red-100 ring-1 ring-red-400/40">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              Déjà réservé du {periode(conflit.dateDebut, conflit.dateFin)} ({conflit.reference}).
            </p>
          )}
        </aside>
      </form>
    </Modal>
  );
}
