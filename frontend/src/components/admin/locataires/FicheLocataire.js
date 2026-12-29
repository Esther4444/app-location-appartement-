"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarRange, Copy, KeyRound, Mail, Pencil, Phone, ShieldCheck, Wallet } from "lucide-react";
import { locatairesApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useToast } from "@/components/ui/Toast";
import { useConfirmation } from "@/components/ui/Confirmation";
import Button from "@/components/ui/Button";
import Badge, { BadgeStatut, MODES_PAIEMENT } from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Avatar, Carte, EnTetePage, EtatVide, LigneInfo, TitreCarte } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { date, montant, periode } from "@/lib/format";
import FormulaireLocataire from "./FormulaireLocataire";

function Retour() {
  return (
    <Link href="/admin/locataires" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-encre/55 hover:text-encre">
      <ArrowLeft className="size-4" /> Locataires
    </Link>
  );
}

export default function FicheLocataire() {
  const { id } = useParams();
  const toast = useToast();
  const confirmer = useConfirmation();
  const { donnees: l, chargement, erreur, recharger } = useDonnees(() => locatairesApi.fiche(Number(id)), [id]);
  const [edition, setEdition] = useState(false);
  const [creationAcces, setCreationAcces] = useState(false);
  const [identifiants, setIdentifiants] = useState(null);

  if (erreur) return (<><Retour /><BlocErreur message={erreur.message} onReessayer={recharger} /></>);
  if (chargement || !l) return <Chargement message="Chargement de la fiche…" />;

  const enregistrer = async (valeurs) => {
    await locatairesApi.enregistrer(valeurs);
    setEdition(false);
    toast.succes("La fiche a été mise à jour.", "Enregistré");
    recharger({ silencieux: true });
  };

  const creerAcces = async () => {
    const ok = await confirmer({
      titre: "Créer l'accès à l'espace locataire ?",
      message: (
        <>
          Un compte sera créé avec l&apos;identifiant <b className="text-encre">{l.email}</b>. Le locataire pourra consulter ses
          réservations, son contrat, ses paiements et ses quittances.
        </>
      ),
      libelleConfirmer: "Créer l'accès",
    });
    if (!ok) return;
    setCreationAcces(true);
    try {
      const r = await locatairesApi.creerAcces(l.id);
      setIdentifiants({ identifiant: r.acces.identifiant, motDePasse: r.motDePasseProvisoire });
      toast.succes("L'accès a été créé.");
      recharger({ silencieux: true });
    } catch (e) {
      toast.erreur(e.message);
    } finally {
      setCreationAcces(false);
    }
  };

  const copier = async (texte) => {
    try {
      await navigator.clipboard.writeText(texte);
      toast.info("Copié dans le presse-papiers.");
    } catch {
      toast.erreur("La copie a échoué. Sélectionnez le texte manuellement.");
    }
  };

  const totalPaye = l.paiements.reduce((s, p) => s + p.montant, 0);

  return (
    <>
      <EnTetePage
        retour={<Retour />}
        titre={l.nomComplet}
        description={`Locataire depuis le ${date(l.creeLe)}${l.profession ? ` · ${l.profession}` : ""}`}
        actions={
          <>
            <Button variante="secondaire" icone={Pencil} onClick={() => setEdition(true)}>Modifier</Button>
            <Button href={`/admin/reservations?nouvelle=1&locataire=${l.id}`} icone={CalendarRange}>Nouvelle réservation</Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <Carte className="p-5">
            <div className="flex items-center gap-4">
              <Avatar nom={l.nomComplet} className="size-14 text-lg" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{l.nomComplet}</p>
                {l.enCours ? <Badge ton="ambre" point>Actuellement sur place</Badge> : <Badge>Pas de séjour en cours</Badge>}
              </div>
            </div>
            <div className="mt-5 space-y-2 text-sm">
              <a href={`mailto:${l.email}`} className="flex items-center gap-2.5 hover:text-brand-700"><Mail className="size-4 text-encre/40" />{l.email}</a>
              <a href={`tel:${l.telephone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 hover:text-brand-700"><Phone className="size-4 text-encre/40" />{l.telephone}</a>
            </div>
            <dl className="mt-4 divide-y divide-sable-200 border-t border-sable-200">
              <LigneInfo libelle="Pièce d'identité">{l.pieceIdentite || "—"}</LigneInfo>
              <LigneInfo libelle="Adresse">{l.adresse || "—"}</LigneInfo>
              <LigneInfo libelle="Séjours">{l.nombreReservations}</LigneInfo>
              <LigneInfo libelle="Total payé">{montant(totalPaye)}</LigneInfo>
              <LigneInfo libelle="Reste dû">
                <span className={l.resteDu > 0 ? "text-red-700" : ""}>{montant(l.resteDu)}</span>
              </LigneInfo>
            </dl>
            {l.notes && <p className="mt-3 rounded-xl bg-sable-100 p-3 text-sm text-encre/70">{l.notes}</p>}
          </Carte>

          <Carte className="p-5">
            <div className="flex items-start gap-3">
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${l.acces?.actif ? "bg-emerald-50 text-emerald-700" : "bg-sable-100 text-encre/50"}`}>
                {l.acces?.actif ? <ShieldCheck className="size-5" /> : <KeyRound className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Accès espace locataire</p>
                {l.acces?.actif ? (
                  <p className="mt-0.5 text-sm text-encre/60">Actif depuis le {date(l.acces.creeLe)} · identifiant {l.acces.identifiant}</p>
                ) : (
                  <p className="mt-0.5 text-sm text-encre/60">Le locataire n&apos;a pas encore d&apos;accès à son espace.</p>
                )}
              </div>
            </div>
            {!l.acces?.actif && (
              <Button className="mt-4 w-full" icone={KeyRound} chargement={creationAcces} onClick={creerAcces}>
                {creationAcces ? "Création…" : "Créer l'accès"}
              </Button>
            )}
          </Carte>
        </div>

        <div className="space-y-6">
          <Carte className="overflow-hidden">
            <TitreCarte icone={CalendarRange} titre="Historique des séjours" sousTitre={`${l.reservations.length} réservation(s)`} />
            <Tableau
              lignes={l.reservations}
              colonnes={[
                {
                  cle: "ref",
                  titre: "Séjour",
                  mobile: "titre",
                  rendu: (r) => (
                    <div>
                      <p className="font-semibold">{r.appartement?.nom}</p>
                      <p className="text-sm text-encre/55">{r.reference} · {periode(r.dateDebut, r.dateFin)}</p>
                    </div>
                  ),
                },
                { cle: "statut", titre: "Statut", rendu: (r) => <BadgeStatut statut={r.statut} type="reservation" /> },
                { cle: "total", titre: "Montant", alignDroite: true, rendu: (r) => montant(r.montantTotal) },
                {
                  cle: "reste",
                  titre: "Reste dû",
                  alignDroite: true,
                  rendu: (r) => <span className={r.resteDu > 0 ? "font-semibold text-red-700" : "text-encre/50"}>{montant(r.resteDu)}</span>,
                },
              ]}
              vide={<EtatVide icone={CalendarRange} titre="Aucun séjour pour le moment" />}
            />
          </Carte>

          <Carte className="overflow-hidden">
            <TitreCarte icone={Wallet} titre="Paiements" sousTitre={`${l.paiements.length} paiement(s)`} />
            <Tableau
              lignes={l.paiements}
              colonnes={[
                { cle: "date", titre: "Date", mobile: "titre", rendu: (p) => <span className="font-semibold">{date(p.date)}</span> },
                { cle: "res", titre: "Réservation", rendu: (p) => p.reservationReference },
                { cle: "mode", titre: "Mode", rendu: (p) => MODES_PAIEMENT[p.mode] || p.mode },
                { cle: "quittance", titre: "Quittance", rendu: (p) => p.quittance?.numero, mobile: "masque" },
                { cle: "montant", titre: "Montant", alignDroite: true, rendu: (p) => <span className="font-semibold">{montant(p.montant)}</span> },
              ]}
              vide={<EtatVide icone={Wallet} titre="Aucun paiement enregistré" />}
            />
          </Carte>
        </div>
      </div>

      {edition && <FormulaireLocataire locataire={l} onFermer={() => setEdition(false)} onEnregistrer={enregistrer} />}

      <Modal
        ouvert={!!identifiants}
        onFermer={() => setIdentifiants(null)}
        titre="Accès créé"
        taille="sm"
        pied={<Button onClick={() => setIdentifiants(null)}>J&apos;ai noté les identifiants</Button>}
      >
        {identifiants && (
          <div className="space-y-4 text-sm">
            <p className="text-encre/70">Transmettez ces identifiants au locataire. Il devra changer son mot de passe à la première connexion.</p>
            {[
              ["Identifiant", identifiants.identifiant],
              ["Mot de passe provisoire", identifiants.motDePasse],
            ].map(([libelle, valeur]) => (
              <div key={libelle} className="flex items-center justify-between gap-3 rounded-xl bg-sable-100 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs text-encre/50">{libelle}</p>
                  <p className="truncate font-mono font-semibold">{valeur}</p>
                </div>
                <Button variante="fantome" taille="icone" onClick={() => copier(valeur)} aria-label={`Copier ${libelle.toLowerCase()}`}>
                  <Copy className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}
