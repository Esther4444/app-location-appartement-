"use client";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, ResumeErreurs, Select } from "@/components/ui/Champ";
import { MODES_PAIEMENT } from "@/components/ui/Badge";
import { useFormulaire } from "@/hooks/useFormulaire";
import { regles } from "@/lib/validation";
import { aujourdhui } from "@/lib/calculs";
import { montant, periode } from "@/lib/format";
import { SYMBOLE_DEVISE } from "@/lib/config";

export default function FormulairePaiement({ reservations, reservationId, onFermer, onEnregistrer }) {
  const encaissables = reservations.filter((r) => r.statut !== "annulee" && r.resteDu > 0);
  const initiale = encaissables.find((r) => r.id === Number(reservationId));

  const f = useFormulaire(
    {
      reservationId: initiale?.id ?? "",
      montant: initiale?.resteDu ?? "",
      date: aujourdhui(),
      mode: "virement",
      referenceTransaction: "",
    },
    {
      reservationId: [regles.requis("Choisissez la réservation concernée.")],
      montant: [regles.requis("Indiquez le montant reçu."), regles.positif()],
      date: [regles.requis("Indiquez la date du paiement.")],
      mode: [regles.requis("Choisissez le mode de paiement.")],
    },
    [
      (v) => {
        const r = encaissables.find((x) => x.id === Number(v.reservationId));
        if (r && Number(v.montant) > r.resteDu) return { montant: `Le montant ne peut pas dépasser le reste dû (${montant(r.resteDu)}).` };
        if (v.date && v.date > aujourdhui()) return { date: "La date du paiement ne peut pas être dans le futur." };
        return {};
      },
    ]
  );

  const r = encaissables.find((x) => x.id === Number(f.valeurs.reservationId));

  const choisirReservation = (e) => {
    const id = e.target.value;
    const choisie = encaissables.find((x) => x.id === Number(id));
    f.changer("reservationId", id);
    if (choisie) f.changer("montant", choisie.resteDu);
  };

  const enregistrer = f.soumettre((v) =>
    onEnregistrer({
      reservationId: Number(v.reservationId),
      montant: Number(v.montant),
      date: v.date,
      mode: v.mode,
      referenceTransaction: v.referenceTransaction.trim(),
    })
  );

  return (
    <Modal
      ouvert
      onFermer={onFermer}
      fermable={!f.envoi}
      titre="Saisir un paiement"
      description="Une quittance est générée automatiquement après l'enregistrement."
      pied={
        <>
          <Button variante="secondaire" onClick={onFermer} disabled={f.envoi}>Annuler</Button>
          <Button type="submit" form="form-paiement" chargement={f.envoi}>{f.envoi ? "Enregistrement…" : "Enregistrer le paiement"}</Button>
        </>
      }
    >
      <form id="form-paiement" onSubmit={enregistrer} noValidate className="space-y-4">
        <ResumeErreurs message={f.erreurGlobale} />
        <Select label="Réservation" requis {...f.champ("reservationId")} onChange={choisirReservation}>
          <option value="">Choisir une réservation avec un solde…</option>
          {encaissables.map((x) => (
            <option key={x.id} value={x.id}>
              {x.reference} — {x.locataire?.nomComplet} — reste {montant(x.resteDu)}
            </option>
          ))}
        </Select>

        {r && (
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-sable-50 p-3 text-center ring-1 ring-sable-200">
            <div><p className="text-xs text-encre/50">Total</p><p className="font-semibold tabular-nums">{montant(r.montantTotal)}</p></div>
            <div><p className="text-xs text-encre/50">Déjà payé</p><p className="font-semibold tabular-nums">{montant(r.montantPaye)}</p></div>
            <div><p className="text-xs text-encre/50">Reste dû</p><p className="font-semibold tabular-nums text-red-700">{montant(r.resteDu)}</p></div>
            <p className="col-span-3 text-xs text-encre/55">{r.appartement?.nom} · {periode(r.dateDebut, r.dateFin)}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={`Montant reçu (${SYMBOLE_DEVISE})`} type="number" min="0" step="1" inputMode="decimal" requis {...f.champ("montant", { type: "nombre" })} />
          <Input label="Date du paiement" type="date" requis max={aujourdhui()} {...f.champ("date")} />
          <Select label="Mode de paiement" requis {...f.champ("mode")}>
            {Object.entries(MODES_PAIEMENT).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Input label="Référence de transaction" placeholder="N° de virement, de chèque…" {...f.champ("referenceTransaction")} />
        </div>
        {r && Number(f.valeurs.montant) > 0 && Number(f.valeurs.montant) <= r.resteDu && (
          <p className="text-sm text-encre/60" aria-live="polite">
            Après ce paiement, il restera <b className="text-encre">{montant(r.resteDu - Number(f.valeurs.montant))}</b> à régler.
          </p>
        )}
      </form>
    </Modal>
  );
}
