"use client";

import { useState } from "react";
import { CalendarRange, FileText, KeyRound, MapPin, Receipt, Wallet } from "lucide-react";
import { espaceLocataireApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useSession } from "@/hooks/useSession";
import Button from "@/components/ui/Button";
import Badge, { BadgeStatut, MODES_PAIEMENT } from "@/components/ui/Badge";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Carte, EnTetePage, EtatVide, Onglets } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { ApercuDocument, Contrat, Quittance } from "@/components/documents/Documents";
import { BAILLEUR } from "@/lib/config";
import { aujourdhui, nombreNuits } from "@/lib/calculs";
import { date, dateLongue, montant, periode, pluriel } from "@/lib/format";

function SejourPhare({ r, onContrat }) {
  const j = aujourdhui();
  const enCours = r.dateDebut <= j && j < r.dateFin;
  const progression = enCours ? Math.round((nombreNuits(r.dateDebut, j) / nombreNuits(r.dateDebut, r.dateFin)) * 100) : 0;
  return (
    <Carte className="overflow-hidden">
      <div className="bg-brand-900 p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge ton={enCours ? "ambre" : "bleu"} point>{enCours ? "Séjour en cours" : "Prochain séjour"}</Badge>
          {r.statut === "en_attente" && <BadgeStatut statut="en_attente" type="reservation" />}
        </div>
        <h2 className="mt-4 font-display text-3xl font-semibold text-white">{r.appartement?.nom}</h2>
        <p className="mt-1 flex items-center gap-1.5 text-brand-100/80">
          <MapPin className="size-4" aria-hidden /> {r.appartement?.adresse}, {r.appartement?.ville}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-brand-100/60">Arrivée</p>
            <p className="font-semibold">{dateLongue(r.dateDebut)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-brand-100/60">Départ</p>
            <p className="font-semibold">{dateLongue(r.dateFin)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-brand-100/60">Reste à régler</p>
            <p className={`font-display text-2xl font-semibold ${r.resteDu > 0 ? "text-accent-300" : "text-emerald-300"}`}>
              {r.resteDu > 0 ? montant(r.resteDu) : "Soldé"}
            </p>
          </div>
        </div>
        {enCours && (
          <div className="mt-6">
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-accent-400" style={{ width: `${progression}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-brand-100/70">
              {pluriel(nombreNuits(j, r.dateFin), "nuit restante", "nuits restantes")}
            </p>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-encre/60">
          {r.resteDu > 0 ? (
            <>Solde à régler avant le <b className="text-encre">{date(r.dateEcheance)}</b>. Contact : {BAILLEUR.telephone}</>
          ) : (
            <>Besoin d&apos;aide pendant votre séjour ? {BAILLEUR.telephone}</>
          )}
        </p>
        {r.contrat && <Button variante="secondaire" icone={FileText} onClick={() => onContrat(r)}>Mon contrat</Button>}
      </div>
    </Carte>
  );
}

export default function EspaceLocataire() {
  const { utilisateur } = useSession();
  const { donnees: d, chargement, erreur, recharger } = useDonnees(
    () => (utilisateur ? espaceLocataireApi.lire(utilisateur.locataireId) : new Promise(() => {})),
    [utilisateur?.locataireId]
  );
  const [onglet, setOnglet] = useState("reservations");
  const [contrat, setContrat] = useState(null);
  const [quittance, setQuittance] = useState(null);

  if (erreur) return <BlocErreur message={erreur.message} onReessayer={recharger} />;
  if (chargement || !d) return <Chargement message="Chargement de votre espace…" />;

  const j = aujourdhui();
  const phare = d.reservations
    .filter((r) => ["confirmee", "en_attente"].includes(r.statut) && r.dateFin > j)
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut))[0];
  const contrats = d.reservations.filter((r) => r.contrat);
  const resteTotal = d.reservations.reduce((s, r) => s + r.resteDu, 0);

  return (
    <>
      <EnTetePage
        titre={`Bonjour ${d.locataire.prenom}`}
        description={resteTotal > 0 ? `Vous avez ${montant(resteTotal)} à régler.` : "Vous êtes à jour de vos paiements. Merci !"}
      />

      <div className="space-y-6">
        {phare ? (
          <SejourPhare r={phare} onContrat={setContrat} />
        ) : (
          <Carte><EtatVide icone={KeyRound} titre="Aucun séjour à venir" message="Contactez-nous pour réserver votre prochain séjour." action={<Button href="/#appartements" variante="secondaire">Voir les appartements</Button>} /></Carte>
        )}

        <Carte className="overflow-hidden">
          <div className="px-4 pt-2">
            <Onglets
              actif={onglet}
              onChange={setOnglet}
              onglets={[
                { valeur: "reservations", libelle: "Réservations", icone: CalendarRange, nombre: d.reservations.length },
                { valeur: "contrats", libelle: "Contrats", icone: FileText, nombre: contrats.length },
                { valeur: "paiements", libelle: "Paiements & quittances", icone: Wallet, nombre: d.paiements.length },
              ]}
            />
          </div>

          {onglet === "reservations" && (
            <Tableau
              lignes={d.reservations}
              colonnes={[
                {
                  cle: "logement",
                  titre: "Logement",
                  mobile: "titre",
                  rendu: (r) => (
                    <div>
                      <p className="font-semibold">{r.appartement?.nom}</p>
                      <p className="text-sm text-encre/55">{r.reference}</p>
                    </div>
                  ),
                },
                { cle: "sejour", titre: "Séjour", rendu: (r) => periode(r.dateDebut, r.dateFin) },
                { cle: "statut", titre: "Statut", rendu: (r) => <BadgeStatut statut={r.statut} type="reservation" /> },
                { cle: "total", titre: "Montant", alignDroite: true, rendu: (r) => montant(r.montantTotal) },
                {
                  cle: "reste",
                  titre: "Reste dû",
                  alignDroite: true,
                  rendu: (r) => (r.resteDu > 0 ? <span className="font-semibold text-red-700">{montant(r.resteDu)}</span> : <span className="text-encre/45">—</span>),
                },
              ]}
              vide={<EtatVide icone={CalendarRange} titre="Aucune réservation" />}
            />
          )}

          {onglet === "contrats" && (
            <Tableau
              lignes={contrats}
              colonnes={[
                { cle: "num", titre: "Contrat", mobile: "titre", rendu: (r) => <span className="font-semibold">{r.contrat.numero}</span> },
                { cle: "logement", titre: "Logement", rendu: (r) => r.appartement?.nom },
                { cle: "sejour", titre: "Séjour", rendu: (r) => periode(r.dateDebut, r.dateFin) },
                { cle: "le", titre: "Établi le", rendu: (r) => date(r.contrat.genereLe) },
              ]}
              actions={(r) => <Button variante="secondaire" taille="sm" icone={FileText} onClick={() => setContrat(r)}>Consulter</Button>}
              vide={<EtatVide icone={FileText} titre="Aucun contrat" message="Le contrat est disponible dès que votre réservation est confirmée." />}
            />
          )}

          {onglet === "paiements" && (
            <Tableau
              lignes={d.paiements}
              colonnes={[
                { cle: "date", titre: "Date", mobile: "titre", rendu: (p) => <span className="font-semibold">{date(p.date)}</span> },
                { cle: "res", titre: "Réservation", rendu: (p) => p.reservation?.reference },
                { cle: "mode", titre: "Mode", rendu: (p) => MODES_PAIEMENT[p.mode] || p.mode },
                { cle: "montant", titre: "Montant", alignDroite: true, rendu: (p) => <span className="font-semibold">{montant(p.montant)}</span> },
              ]}
              actions={(p) => <Button variante="secondaire" taille="sm" icone={Receipt} onClick={() => setQuittance(p)}>Quittance</Button>}
              vide={<EtatVide icone={Wallet} titre="Aucun paiement enregistré" />}
            />
          )}
        </Carte>
      </div>

      <ApercuDocument ouvert={!!contrat} onFermer={() => setContrat(null)} titre={`Contrat ${contrat?.contrat?.numero ?? ""}`}>
        {contrat && <Contrat reservation={contrat} locataire={{ ...d.locataire, nomComplet: `${d.locataire.prenom} ${d.locataire.nom}` }} />}
      </ApercuDocument>
      <ApercuDocument ouvert={!!quittance} onFermer={() => setQuittance(null)} titre={`Quittance ${quittance?.quittance?.numero ?? ""}`}>
        {quittance && (
          <Quittance paiement={quittance} reservation={quittance.reservation} locataire={{ nomComplet: `${d.locataire.prenom} ${d.locataire.nom}` }} />
        )}
      </ApercuDocument>
    </>
  );
}
