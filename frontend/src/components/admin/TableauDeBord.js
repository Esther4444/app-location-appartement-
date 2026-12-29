"use client";

import Link from "next/link";
import {
  AlertOctagon,
  ArrowRight,
  BedDouble,
  CalendarCheck,
  CalendarClock,
  DoorOpen,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  Wallet,
} from "lucide-react";
import { tableauDeBordApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useSession } from "@/hooks/useSession";
import Button from "@/components/ui/Button";
import Badge, { BadgeStatut } from "@/components/ui/Badge";
import { BlocErreur, Squelette } from "@/components/ui/Chargement";
import { Carte, CarteStat, EnTetePage, EtatVide, TitreCarte } from "@/components/ui/Elements";
import { dateLongue, montant, pluriel, versDate } from "@/lib/format";
import { aujourdhui, nombreNuits } from "@/lib/calculs";

function dansCombien(iso) {
  const n = nombreNuits(aujourdhui(), iso);
  if (n === 0) return "Aujourd'hui";
  if (n === 1) return "Demain";
  return `Dans ${n} jours`;
}

function SqueletteTableau() {
  return (
    <div role="status" aria-label="Chargement du tableau de bord" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Squelette key={i} className="h-32 rounded-2xl" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Squelette className="h-80 rounded-2xl" />
        <Squelette className="h-80 rounded-2xl" />
      </div>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}

function Mouvement({ r, type }) {
  const arrivee = type === "arrivee";
  const jour = arrivee ? r.dateDebut : r.dateFin;
  return (
    <li className="flex items-center gap-4 px-5 py-3.5">
      <div className="w-12 shrink-0 rounded-xl bg-sable-100 py-1.5 text-center">
        <p className="text-[11px] font-semibold uppercase text-encre/50">
          {new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(versDate(jour))}
        </p>
        <p className="font-display text-lg font-semibold leading-none">{Number(jour.slice(8, 10))}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{r.locataire?.nomComplet}</p>
        <p className="truncate text-sm text-encre/55">{r.appartement?.nom} · {pluriel(nombreNuits(r.dateDebut, r.dateFin), "nuit")}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge ton={arrivee ? "bleu" : "neutre"}>
          {arrivee ? <LogIn className="size-3" aria-hidden /> : <LogOut className="size-3" aria-hidden />}
          {dansCombien(jour)}
        </Badge>
        {r.statut === "en_attente" && <BadgeStatut statut={r.statut} type="reservation" />}
      </div>
    </li>
  );
}

export default function TableauDeBord() {
  const { utilisateur } = useSession();
  const { donnees: d, chargement, erreur, recharger } = useDonnees(() => tableauDeBordApi.lire(), []);

  const prenom = utilisateur?.nom?.split(" ")[0];

  return (
    <>
      <EnTetePage
        titre={prenom ? `Bonjour ${prenom}` : "Tableau de bord"}
        description={d ? `Situation de vos logements au ${dateLongue(aujourdhui())}.` : "Situation de vos logements."}
        actions={
          <>
            <Button href="/admin/paiements?nouveau=1" variante="secondaire" icone={Wallet}>Saisir un paiement</Button>
            <Button href="/admin/reservations?nouvelle=1" icone={Plus}>Nouvelle réservation</Button>
          </>
        }
      />

      {erreur ? (
        <BlocErreur message={erreur.message} onReessayer={recharger} />
      ) : chargement || !d ? (
        <SqueletteTableau />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
            <CarteStat libelle="Logements libres" valeur={d.compteurs.libres} detail={`sur ${d.compteurs.total} en location`} icone={DoorOpen} ton="vert" />
            <CarteStat libelle="Réservés" valeur={d.compteurs.reserves} detail="séjour à venir" icone={CalendarCheck} ton="bleu" />
            <CarteStat libelle="Occupés" valeur={d.compteurs.occupes} detail="locataire sur place" icone={KeyRound} ton="ambre" />
            <CarteStat libelle="Arrivées à venir" valeur={d.arrivees.length} detail="dans les 14 jours" icone={CalendarClock} ton="violet" />
            <CarteStat
              libelle="Impayés"
              valeur={montant(d.totalImpayes)}
              detail={pluriel(d.impayes.length, "dossier en retard", "dossiers en retard")}
              icone={AlertOctagon}
              accent
              className="col-span-2 xl:col-span-1"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            {/* Occupation */}
            <Carte>
              <TitreCarte
                icone={BedDouble}
                titre="État des logements"
                sousTitre="Aujourd'hui"
                action={<Link href="/admin/calendrier" className="text-sm font-semibold text-brand-700 hover:underline">Calendrier</Link>}
              />
              <div className="px-5 pt-4">
                <div className="flex h-3 overflow-hidden rounded-full bg-sable-100" aria-hidden>
                  <div className="bg-accent-400" style={{ width: `${(d.compteurs.occupes / d.compteurs.total) * 100}%` }} />
                  <div className="bg-sky-400" style={{ width: `${(d.compteurs.reserves / d.compteurs.total) * 100}%` }} />
                  <div className="bg-brand-500" style={{ width: `${(d.compteurs.libres / d.compteurs.total) * 100}%` }} />
                </div>
                <p className="mt-2 text-sm text-encre/60">
                  Taux d&apos;occupation : <span className="font-semibold text-encre">{Math.round((d.compteurs.occupes / Math.max(1, d.compteurs.total)) * 100)} %</span>
                </p>
              </div>
              <ul className="mt-2 divide-y divide-sable-200/80">
                {d.appartements.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{a.nom}</p>
                      <p className="text-sm text-encre/50">{a.reference} · {a.type}</p>
                    </div>
                    <BadgeStatut statut={a.statut} />
                  </li>
                ))}
              </ul>
            </Carte>

            <div className="space-y-6">
              <Carte>
                <TitreCarte
                  icone={Wallet}
                  titre="Encaissé ce mois-ci"
                  action={<Link href="/admin/paiements" className="text-sm font-semibold text-brand-700 hover:underline">Paiements</Link>}
                />
                <div className="px-5 py-4">
                  <p className="font-display text-3xl font-semibold tabular-nums">{montant(d.encaisseMois)}</p>
                  {d.enAttente > 0 && (
                    <p className="mt-1 text-sm text-encre/60">
                      {pluriel(d.enAttente, "réservation attend", "réservations attendent")} votre confirmation.{" "}
                      <Link href="/admin/reservations" className="font-semibold text-brand-700 hover:underline">Voir</Link>
                    </p>
                  )}
                </div>
              </Carte>

              <Carte>
                <TitreCarte
                  icone={AlertOctagon}
                  titre="Impayés"
                  action={<Link href="/admin/impayes" className="text-sm font-semibold text-brand-700 hover:underline">Tout voir</Link>}
                />
                {d.impayes.length === 0 ? (
                  <EtatVide icone={Wallet} titre="Aucun impayé" message="Tous les soldes échus sont réglés." />
                ) : (
                  <ul className="divide-y divide-sable-200/80">
                    {d.impayes.slice(0, 4).map((r) => (
                      <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{r.locataire?.nomComplet}</p>
                          <p className="text-sm text-red-700">{pluriel(r.joursRetard, "jour")} de retard</p>
                        </div>
                        <p className="font-semibold tabular-nums text-red-700">{montant(r.resteDu)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Carte>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Carte>
              <TitreCarte icone={LogIn} titre="Arrivées à venir" sousTitre="14 prochains jours" />
              {d.arrivees.length === 0 ? (
                <EtatVide icone={CalendarClock} titre="Aucune arrivée prévue" />
              ) : (
                <ul className="divide-y divide-sable-200/80">{d.arrivees.map((r) => <Mouvement key={r.id} r={r} type="arrivee" />)}</ul>
              )}
            </Carte>
            <Carte>
              <TitreCarte icone={LogOut} titre="Départs à venir" sousTitre="14 prochains jours" />
              {d.departs.length === 0 ? (
                <EtatVide icone={CalendarClock} titre="Aucun départ prévu" />
              ) : (
                <ul className="divide-y divide-sable-200/80">{d.departs.map((r) => <Mouvement key={r.id} r={r} type="depart" />)}</ul>
              )}
              <div className="border-t border-sable-200 px-5 py-3 text-right">
                <Link href="/admin/reservations" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                  Toutes les réservations <ArrowRight className="size-4" />
                </Link>
              </div>
            </Carte>
          </div>
        </div>
      )}
    </>
  );
}
