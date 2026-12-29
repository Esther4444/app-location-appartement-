"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { appartementsApi, reservationsApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import Button from "@/components/ui/Button";
import { BadgeStatut } from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Carte, EnTetePage, EtatVide, LigneInfo } from "@/components/ui/Elements";
import { Select } from "@/components/ui/Champ";
import { aujourdhui, nombreNuits } from "@/lib/calculs";
import { mois as nomMois, montant, periode, pluriel, versIso } from "@/lib/format";

const LARGEUR_JOUR = 40; // px
const COULEURS = {
  confirmee: "bg-brand-600 text-white hover:bg-brand-700",
  en_attente: "bg-violet-100 text-violet-900 ring-1 ring-inset ring-violet-300 hover:bg-violet-200 bg-[repeating-linear-gradient(135deg,transparent,transparent_6px,rgb(139_92_246/0.12)_6px,rgb(139_92_246/0.12)_12px)]",
  terminee: "bg-sable-300/80 text-encre/70 hover:bg-sable-300",
};

const charger = async () => {
  const [appartements, reservations] = await Promise.all([appartementsApi.lister(), reservationsApi.lister()]);
  return { appartements: appartements.filter((a) => !a.archive), reservations: reservations.filter((r) => r.statut !== "annulee") };
};

function joursDuMois(annee, m) {
  const n = new Date(annee, m + 1, 0).getDate();
  return Array.from({ length: n }, (_, i) => new Date(annee, m, i + 1));
}

export default function Calendrier() {
  const { donnees, chargement, erreur, recharger } = useDonnees(charger, []);
  const [curseur, setCurseur] = useState(null); // { annee, mois }
  const [jour, setJour] = useState(null);
  const [filtre, setFiltre] = useState("tous");
  const [selection, setSelection] = useState(null);

  // La date du jour est lue côté navigateur (pas pendant le pré-rendu).
  useEffect(() => {
    const d = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurseur({ annee: d.getFullYear(), mois: d.getMonth() });
    setJour(aujourdhui());
  }, []);

  const jours = useMemo(() => (curseur ? joursDuMois(curseur.annee, curseur.mois) : []), [curseur]);
  const debutMois = jours.length ? versIso(jours[0]) : "";
  const finMois = jours.length ? versIso(new Date(curseur.annee, curseur.mois + 1, 1)) : "";

  const decaler = (n) =>
    setCurseur((c) => {
      const d = new Date(c.annee, c.mois + n, 1);
      return { annee: d.getFullYear(), mois: d.getMonth() };
    });
  const revenir = () => {
    const d = new Date();
    setCurseur({ annee: d.getFullYear(), mois: d.getMonth() });
  };

  const appartements = (donnees?.appartements || []).filter((a) => filtre === "tous" || a.id === Number(filtre));

  const pret = donnees && curseur;
  const tauxOccupation = useMemo(() => {
    if (!pret || !appartements.length) return 0;
    let nuits = 0;
    donnees.reservations
      .filter((r) => r.statut !== "en_attente" && appartements.some((a) => a.id === r.appartementId))
      .forEach((r) => {
        const debut = r.dateDebut > debutMois ? r.dateDebut : debutMois;
        const fin = r.dateFin < finMois ? r.dateFin : finMois;
        if (fin > debut) nuits += nombreNuits(debut, fin);
      });
    return Math.round((nuits / (appartements.length * jours.length)) * 100);
  }, [pret, donnees, appartements, debutMois, finMois, jours.length]);

  return (
    <>
      <EnTetePage
        titre="Calendrier"
        description="Disponibilités de chaque appartement, mois par mois."
        actions={<Button icone={Plus} href="/admin/reservations?nouvelle=1">Nouvelle réservation</Button>}
      />

      {erreur ? (
        <BlocErreur message={erreur.message} onReessayer={recharger} />
      ) : chargement || !pret ? (
        <Carte><Chargement message="Chargement du calendrier…" /></Carte>
      ) : (
        <Carte className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-sable-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Button variante="secondaire" taille="icone" onClick={() => decaler(-1)} aria-label="Mois précédent"><ChevronLeft className="size-4" /></Button>
              <h2 className="min-w-40 text-center font-display text-xl font-semibold" aria-live="polite">{nomMois(jours[0])}</h2>
              <Button variante="secondaire" taille="icone" onClick={() => decaler(1)} aria-label="Mois suivant"><ChevronRight className="size-4" /></Button>
              <Button variante="fantome" taille="sm" onClick={revenir}>Aujourd&apos;hui</Button>
            </div>
            <div className="flex items-center gap-3">
              <p className="hidden text-sm text-encre/60 md:block">Occupation : <b className="text-encre">{tauxOccupation} %</b></p>
              <Select aria-label="Filtrer par appartement" value={filtre} onChange={(e) => setFiltre(e.target.value)} className="sm:w-60">
                <option value="tous">Tous les appartements</option>
                {donnees.appartements.map((a) => <option key={a.id} value={a.id}>{a.nom}</option>)}
              </Select>
            </div>
          </div>

          {appartements.length === 0 ? (
            <EtatVide icone={CalendarDays} titre="Aucun appartement en location" />
          ) : (
            <div className="overflow-x-auto">
              <div className="relative" style={{ minWidth: 200 + jours.length * LARGEUR_JOUR }}>
                {/* En-tête des jours */}
                <div className="flex border-b border-sable-200 bg-sable-50/80">
                  <div className="sticky left-0 z-20 w-32 shrink-0 sm:w-[200px] border-r border-sable-200 bg-sable-50 px-3 py-2 text-xs sm:px-4 font-semibold uppercase tracking-wide text-encre/45">
                    Appartement
                  </div>
                  {jours.map((d) => {
                    const iso = versIso(d);
                    const weekend = d.getDay() === 0 || d.getDay() === 6;
                    return (
                      <div
                        key={iso}
                        style={{ width: LARGEUR_JOUR }}
                        className={`shrink-0 py-1.5 text-center ${weekend ? "bg-sable-100" : ""} ${iso === jour ? "bg-accent-100!" : ""}`}
                      >
                        <p className="text-[10px] font-semibold uppercase text-encre/40">
                          {new Intl.DateTimeFormat("fr-FR", { weekday: "narrow" }).format(d)}
                        </p>
                        <p className={`text-sm font-semibold ${iso === jour ? "text-accent-700" : ""}`}>{d.getDate()}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Lignes */}
                {appartements.map((a) => {
                  const resas = donnees.reservations.filter(
                    (r) => r.appartementId === a.id && r.dateDebut < finMois && r.dateFin > debutMois
                  );
                  return (
                    <div key={a.id} className="flex border-b border-sable-200/80 last:border-0">
                      <div className="sticky left-0 z-20 w-32 shrink-0 sm:w-[200px] border-r border-sable-200 bg-white px-3 py-3 sm:px-4">
                        <p className="truncate text-sm font-semibold">{a.nom}</p>
                        <p className="truncate text-xs text-encre/50">{a.type} · {montant(a.tarif)}/{a.periodicite}</p>
                      </div>
                      <div className="relative flex h-[60px]">
                        {jours.map((d) => {
                          const iso = versIso(d);
                          const weekend = d.getDay() === 0 || d.getDay() === 6;
                          return (
                            <div
                              key={iso}
                              style={{ width: LARGEUR_JOUR }}
                              className={`h-full shrink-0 border-r border-sable-200/50 ${weekend ? "bg-sable-50" : ""} ${iso === jour ? "bg-accent-50!" : ""}`}
                            />
                          );
                        })}
                        {resas.map((r) => {
                          // Les barres commencent et finissent à mi-journée (arrivée l'après-midi, départ le matin).
                          const debut = r.dateDebut < debutMois ? -0.5 : nombreNuits(debutMois, r.dateDebut);
                          const fin = r.dateFin > finMois ? jours.length - 0.5 : nombreNuits(debutMois, r.dateFin);
                          const gauche = (debut + 0.5) * LARGEUR_JOUR + 2;
                          const largeur = Math.max(LARGEUR_JOUR * 0.6, (fin - debut) * LARGEUR_JOUR - 4);
                          return (
                            <button
                              key={r.id}
                              onClick={() => setSelection(r)}
                              style={{ left: gauche, width: largeur }}
                              className={`absolute top-1/2 z-10 flex h-9 -translate-y-1/2 items-center overflow-hidden rounded-lg px-2 text-left text-xs font-semibold shadow-sm transition-colors ${COULEURS[r.statut]}`}
                              title={`${r.locataire?.nomComplet} — ${periode(r.dateDebut, r.dateFin)}`}
                            >
                              <span className="truncate">{r.locataire?.nomComplet}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-sable-200 px-4 py-3 text-xs text-encre/60">
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-brand-600" /> Confirmée</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-violet-200 ring-1 ring-violet-300" /> En attente</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-sable-300" /> Terminée</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-accent-100 ring-1 ring-accent-200" /> Aujourd&apos;hui</span>
            <span className="md:hidden">Faites glisser horizontalement pour voir tout le mois.</span>
          </div>
        </Carte>
      )}

      <Modal
        ouvert={!!selection}
        onFermer={() => setSelection(null)}
        titre={selection?.locataire?.nomComplet}
        description={selection && `${selection.reference} · ${selection.appartement?.nom}`}
        taille="sm"
        pied={
          <>
            <Button variante="secondaire" onClick={() => setSelection(null)}>Fermer</Button>
            <Button href="/admin/reservations">Voir les réservations</Button>
          </>
        }
      >
        {selection && (
          <dl className="divide-y divide-sable-200">
            <LigneInfo libelle="Statut"><BadgeStatut statut={selection.statut} type="reservation" /></LigneInfo>
            <LigneInfo libelle="Séjour">{periode(selection.dateDebut, selection.dateFin)}</LigneInfo>
            <LigneInfo libelle="Durée">{pluriel(nombreNuits(selection.dateDebut, selection.dateFin), "nuit")}</LigneInfo>
            <LigneInfo libelle="Montant">{montant(selection.montantTotal)}</LigneInfo>
            <LigneInfo libelle="Reste dû">{montant(selection.resteDu)}</LigneInfo>
          </dl>
        )}
      </Modal>
    </>
  );
}
