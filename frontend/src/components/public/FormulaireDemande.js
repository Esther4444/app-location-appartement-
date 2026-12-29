"use client";

import { CalendarX2, Mail, Phone } from "lucide-react";
import { Input, ResumeErreurs, Textarea } from "@/components/ui/Champ";
import { useFormulaire } from "@/hooks/useFormulaire";
import { regles } from "@/lib/validation";
import { aujourdhui, calculerMontant, chevauche } from "@/lib/calculs";
import { date, montant } from "@/lib/format";
import { publicApi } from "@/services";

export const ID_FORMULAIRE_DEMANDE = "formulaire-demande";

/**
 * Demande de réservation d'un visiteur (sans compte).
 * Le montant affiché est une estimation : le propriétaire confirme le montant exact.
 */
export default function FormulaireDemande({ appartement, onEnvoyee, onEnvoi }) {
  const periodes = appartement.periodesIndisponibles || [];
  const f = useFormulaire(
    { dateDebut: "", dateFin: "", nombreVoyageurs: 1, prenom: "", nom: "", email: "", telephone: "", message: "" },
    {
      dateDebut: [regles.requis("Choisissez une date d'arrivée.")],
      dateFin: [regles.requis("Choisissez une date de départ.")],
      nombreVoyageurs: [
        regles.requis("Indiquez le nombre de personnes."),
        regles.entier(),
        regles.min(1, "Indiquez au moins 1 personne."),
        regles.max(appartement.capacite, `Ce logement accueille ${appartement.capacite} personnes au maximum.`),
      ],
      prenom: [regles.requis("Saisissez votre prénom.")],
      nom: [regles.requis("Saisissez votre nom.")],
      email: [regles.requis("Saisissez votre adresse e-mail pour recevoir la réponse."), regles.email()],
      telephone: [regles.requis("Saisissez un numéro où vous joindre."), regles.telephone()],
    },
    [
      ({ dateDebut, dateFin }) => {
        if (dateDebut && dateDebut < aujourdhui()) return { dateDebut: "La date d'arrivée ne peut pas être passée." };
        if (dateDebut && dateFin && dateFin <= dateDebut) return { dateFin: "Le départ doit être après l'arrivée." };
        if (dateDebut && dateFin && periodes.some((p) => chevauche(dateDebut, dateFin, p.debut, p.fin))) {
          return { dateDebut: "Le logement n'est pas disponible sur une partie de ces dates." };
        }
        return null;
      },
    ]
  );

  const { dateDebut, dateFin } = f.valeurs;
  const estimation = dateDebut && dateFin && dateFin > dateDebut ? calculerMontant(appartement, dateDebut, dateFin) : null;

  const envoyer = f.soumettre(async (v) => {
    onEnvoi?.(true);
    try {
      const resultat = await publicApi.demanderReservation({
        appartementId: appartement.id,
        dateDebut: v.dateDebut,
        dateFin: v.dateFin,
        nombreVoyageurs: Number(v.nombreVoyageurs),
        prenom: v.prenom,
        nom: v.nom,
        email: v.email,
        telephone: v.telephone,
        message: v.message,
      });
      onEnvoyee({ ...resultat, email: v.email.trim(), dateDebut: v.dateDebut, dateFin: v.dateFin });
    } finally {
      onEnvoi?.(false);
    }
  });

  return (
    <form id={ID_FORMULAIRE_DEMANDE} onSubmit={envoyer} noValidate className="space-y-5">
      <ResumeErreurs message={f.erreurGlobale} />

      <fieldset className="space-y-4">
        <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-accent-600">Votre séjour</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Arrivée" type="date" requis min={aujourdhui()} {...f.champ("dateDebut")} />
          <Input label="Départ" type="date" requis min={dateDebut || aujourdhui()} {...f.champ("dateFin")} />
          <Input
            label="Personnes"
            type="number"
            min="1"
            max={appartement.capacite}
            inputMode="numeric"
            requis
            aide={`${appartement.capacite} au maximum`}
            {...f.champ("nombreVoyageurs", { type: "nombre" })}
          />
        </div>

        {periodes.length > 0 && (
          <div className="flex gap-2.5 rounded-xl bg-sable-100 px-3.5 py-3 text-sm text-encre/70">
            <CalendarX2 className="mt-0.5 size-4 shrink-0 text-encre/50" aria-hidden />
            <p>
              Déjà réservé :{" "}
              {periodes.map((p, i) => (
                <span key={p.debut} className="font-semibold text-encre">
                  {i > 0 && ", "}du {date(p.debut)} au {date(p.fin)}
                </span>
              ))}
              .
            </p>
          </div>
        )}

        {estimation && (
          <div className="rounded-xl bg-brand-50 px-4 py-3 ring-1 ring-brand-100" aria-live="polite">
            <div className="flex items-baseline justify-between gap-3 text-sm text-brand-900">
              <span>
                {estimation.unites} {estimation.libelleUnite} × {montant(appartement.tarif)}
              </span>
              <span className="font-semibold">{montant(estimation.loyer)}</span>
            </div>
            {estimation.caution > 0 && (
              <div className="mt-1 flex items-baseline justify-between gap-3 text-sm text-brand-900">
                <span>Caution (restituée après l&apos;état des lieux)</span>
                <span className="font-semibold">{montant(estimation.caution)}</span>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-brand-100 pt-2">
              <span className="text-sm font-semibold text-brand-900">Total estimé</span>
              <span className="font-display text-xl font-semibold text-brand-800">{montant(estimation.total)}</span>
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-accent-600">Vos coordonnées</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Prénom" autoComplete="given-name" requis {...f.champ("prenom")} />
          <Input label="Nom" autoComplete="family-name" requis {...f.champ("nom")} />
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="nom@exemple.fr"
            prefixe={<Mail className="size-4" />}
            requis
            {...f.champ("email")}
          />
          <Input
            label="Téléphone"
            type="tel"
            autoComplete="tel"
            placeholder="077 12 34 56"
            prefixe={<Phone className="size-4" />}
            requis
            {...f.champ("telephone")}
          />
        </div>
        <Textarea
          label="Message"
          rows={3}
          placeholder="Heure d'arrivée prévue, motif du séjour, question…"
          aide="Facultatif"
          {...f.champ("message")}
        />
      </fieldset>

      <p className="text-xs leading-relaxed text-encre/55">
        Cette demande ne vous engage pas et aucun paiement n&apos;est demandé maintenant. Le propriétaire vous répond par
        e-mail avec le contrat et le montant exact. Vos coordonnées servent uniquement à traiter cette demande.
      </p>
    </form>
  );
}
