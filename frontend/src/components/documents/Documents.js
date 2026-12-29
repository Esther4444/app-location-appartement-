"use client";

import { Printer } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { MODES_PAIEMENT } from "@/components/ui/Badge";
import { BAILLEUR } from "@/lib/config";
import { calculerMontant, nombreNuits } from "@/lib/calculs";
import { date, dateLongue, montant } from "@/lib/format";

function Feuille({ titre, numero, children }) {
  return (
    <article className="zone-impression mx-auto max-w-2xl bg-white font-sans text-[13.5px] leading-relaxed text-encre">
      <header className="flex items-start justify-between gap-6 border-b-2 border-brand-800 pb-5">
        <div>
          {/* Logo complet (emblème + nom) en tête des contrats et quittances */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo/logo.png" alt={BAILLEUR.nom} width={429} height={369} className="h-20 w-auto" />
          <p className="mt-2 text-xs text-encre/60">{BAILLEUR.adresse}<br />{BAILLEUR.email} · {BAILLEUR.telephone}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-xl font-semibold uppercase tracking-wide">{titre}</p>
          <p className="mt-1 text-xs text-encre/60">N° {numero}</p>
        </div>
      </header>
      <div className="pt-6">{children}</div>
    </article>
  );
}

function Bloc({ titre, children }) {
  return (
    <section className="mb-5 break-inside-avoid">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-800">{titre}</h3>
      {children}
    </section>
  );
}

export function Contrat({ reservation: r, locataire }) {
  const calcul = calculerMontant(r.appartement, r.dateDebut, r.dateFin);
  const nuits = nombreNuits(r.dateDebut, r.dateFin);
  return (
    <Feuille titre="Contrat de location" numero={r.contrat?.numero}>
      <p className="mb-5 text-encre/70">
        Contrat de location meublée établi le {dateLongue(r.contrat?.genereLe)}, relatif à la réservation {r.reference}.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Bloc titre="Le bailleur">
          <p className="font-semibold">{BAILLEUR.nom}</p>
          <p>{BAILLEUR.adresse}</p>
        </Bloc>
        <Bloc titre="Le locataire">
          <p className="font-semibold">{locataire?.nomComplet || `${locataire?.prenom ?? ""} ${locataire?.nom ?? ""}`}</p>
          <p>{locataire?.email}</p>
          <p>{locataire?.telephone}</p>
          {locataire?.pieceIdentite && <p>{locataire.pieceIdentite}</p>}
        </Bloc>
      </div>
      <Bloc titre="Le logement">
        <p><span className="font-semibold">{r.appartement?.nom}</span> ({r.appartement?.reference}) — {r.appartement?.adresse}, {r.appartement?.ville}</p>
      </Bloc>
      <Bloc titre="Durée">
        <p>Du <b>{dateLongue(r.dateDebut)}</b> au <b>{dateLongue(r.dateFin)}</b>, soit {nuits} nuit{nuits > 1 ? "s" : ""}, pour {r.nombreVoyageurs} occupant(s) au maximum.</p>
      </Bloc>
      <Bloc titre="Conditions financières">
        <table className="w-full border-collapse text-left">
          <tbody>
            <tr className="border-b border-sable-200">
              <td className="py-1.5">Loyer — {calcul.unites} {calcul.libelleUnite} × {montant(r.appartement?.tarif)}</td>
              <td className="py-1.5 text-right tabular-nums">{montant(r.montantLoyer)}</td>
            </tr>
            <tr className="border-b border-sable-200">
              <td className="py-1.5">Dépôt de garantie (restitué après l&apos;état des lieux de sortie)</td>
              <td className="py-1.5 text-right tabular-nums">{montant(r.caution)}</td>
            </tr>
            <tr className="font-semibold">
              <td className="py-2">Total à régler au plus tard le {date(r.dateEcheance)}</td>
              <td className="py-2 text-right tabular-nums">{montant(r.montantTotal)}</td>
            </tr>
          </tbody>
        </table>
      </Bloc>
      <Bloc titre="Engagements">
        <ul className="list-disc space-y-1 pl-5 text-encre/80">
          <li>Le locataire s&apos;engage à occuper paisiblement le logement et à le restituer en bon état.</li>
          <li>Le logement est non-fumeur ; les animaux sont admis uniquement avec l&apos;accord écrit du bailleur.</li>
          <li>Un état des lieux est réalisé à l&apos;arrivée et au départ.</li>
          <li>Toute annulation moins de 7 jours avant l&apos;arrivée entraîne la facturation de la première nuit ou du premier mois.</li>
        </ul>
      </Bloc>
      <div className="mt-8 grid grid-cols-2 gap-6 text-center text-xs text-encre/60">
        <div className="border-t border-sable-300 pt-2">Le bailleur<br />« Lu et approuvé »</div>
        <div className="border-t border-sable-300 pt-2">Le locataire<br />« Lu et approuvé »</div>
      </div>
    </Feuille>
  );
}

export function Quittance({ paiement: p, reservation: r, locataire }) {
  const nom = locataire?.nomComplet || r?.locataire?.nomComplet;
  return (
    <Feuille titre="Quittance" numero={p.quittance?.numero}>
      <p className="mb-6">
        Je soussigné(e), <b>{BAILLEUR.nom}</b>, bailleur du logement <b>{r?.appartement?.nom}</b> situé {r?.appartement?.adresse},{" "}
        {r?.appartement?.ville}, déclare avoir reçu de <b>{nom}</b> la somme de :
      </p>
      <p className="mb-6 rounded-xl bg-brand-50 py-4 text-center font-display text-3xl font-semibold text-brand-900">{montant(p.montant)}</p>
      <table className="mb-6 w-full border-collapse text-left">
        <tbody className="[&_td]:py-1.5 [&_tr]:border-b [&_tr]:border-sable-200">
          <tr><td className="text-encre/60">Réservation</td><td className="text-right">{r?.reference}</td></tr>
          <tr><td className="text-encre/60">Période</td><td className="text-right">{date(r?.dateDebut)} – {date(r?.dateFin)}</td></tr>
          <tr><td className="text-encre/60">Date du paiement</td><td className="text-right">{date(p.date)}</td></tr>
          <tr><td className="text-encre/60">Mode de paiement</td><td className="text-right">{MODES_PAIEMENT[p.mode] || p.mode}{p.referenceTransaction ? ` (${p.referenceTransaction})` : ""}</td></tr>
          <tr><td className="text-encre/60">Référence du paiement</td><td className="text-right">{p.reference}</td></tr>
        </tbody>
      </table>
      <p className="text-encre/70">
        Cette quittance annule tous les reçus qui auraient pu être établis précédemment pour ce même paiement.
      </p>
      <p className="mt-8 text-right">Fait à {BAILLEUR.ville}, le {date(p.date)}<br /><span className="text-encre/60">Le bailleur</span></p>
    </Feuille>
  );
}

/** Fenêtre d'aperçu d'un document avec bouton « Imprimer / PDF ». */
export function ApercuDocument({ titre, ouvert, onFermer, children }) {
  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      titre={titre}
      taille="lg"
      pied={
        <>
          <Button variante="secondaire" onClick={onFermer}>Fermer</Button>
          <Button icone={Printer} onClick={() => window.print()}>Imprimer / enregistrer en PDF</Button>
        </>
      }
    >
      <div className="rounded-2xl bg-sable-100 p-3 sm:p-6">
        <div className="rounded-xl bg-white p-5 shadow-carte sm:p-8">{children}</div>
      </div>
    </Modal>
  );
}
