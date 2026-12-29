"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Ban, CalendarRange, CheckCircle2, FileText, Pencil, Plus, Wallet } from "lucide-react";
import { appartementsApi, locatairesApi, reservationsApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useToast } from "@/components/ui/Toast";
import { useConfirmation } from "@/components/ui/Confirmation";
import Button from "@/components/ui/Button";
import Badge, { BadgeStatut } from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Carte, EnTetePage, EtatVide, Filtres, LigneInfo, Recherche } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { ApercuDocument, Contrat } from "@/components/documents/Documents";
import { date, montant, periode, pluriel } from "@/lib/format";
import { nombreNuits } from "@/lib/calculs";
import FormulaireReservation from "./FormulaireReservation";

const charger = async () => {
  const [reservations, appartements, locataires] = await Promise.all([
    reservationsApi.lister(),
    appartementsApi.lister(),
    locatairesApi.lister(),
  ]);
  return { reservations, appartements, locataires };
};

export default function GestionReservations() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const confirmer = useConfirmation();
  const { donnees, chargement, erreur, recharger, setDonnees } = useDonnees(charger, []);
  const [filtre, setFiltre] = useState("actives");
  const [recherche, setRecherche] = useState("");
  const [formulaire, setFormulaire] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [contrat, setContrat] = useState(null);
  const [action, setAction] = useState(null);

  // Ouverture directe du formulaire : /admin/reservations?nouvelle=1&locataire=3
  useEffect(() => {
    if (params.get("nouvelle")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormulaire({ locataireId: params.get("locataire") || "" });
      router.replace("/admin/reservations", { scroll: false });
    }
  }, [params, router]);

  const reservations = useMemo(() => donnees?.reservations || [], [donnees]);
  const detail = reservations.find((r) => r.id === detailId);

  const compte = (fn) => reservations.filter(fn).length;
  const filtres = [
    { valeur: "actives", libelle: "En cours & à venir", nombre: compte((r) => ["en_attente", "confirmee"].includes(r.statut)) },
    { valeur: "en_attente", libelle: "En attente", nombre: compte((r) => r.statut === "en_attente") },
    { valeur: "confirmee", libelle: "Confirmées", nombre: compte((r) => r.statut === "confirmee") },
    { valeur: "terminee", libelle: "Terminées", nombre: compte((r) => r.statut === "terminee") },
    { valeur: "annulee", libelle: "Annulées", nombre: compte((r) => r.statut === "annulee") },
    { valeur: "toutes", libelle: "Toutes", nombre: reservations.length },
  ];

  const q = recherche.trim().toLowerCase();
  const visibles = reservations
    .filter((r) =>
      filtre === "toutes" ? true : filtre === "actives" ? ["en_attente", "confirmee"].includes(r.statut) : r.statut === filtre
    )
    .filter((r) => !q || [r.reference, r.locataire?.nomComplet, r.appartement?.nom].some((v) => v?.toLowerCase().includes(q)));

  const remplacer = (maj) =>
    setDonnees((d) => ({ ...d, reservations: d.reservations.some((r) => r.id === maj.id) ? d.reservations.map((r) => (r.id === maj.id ? maj : r)) : [maj, ...d.reservations] }));

  const enregistrer = async (valeurs) => {
    const r = await reservationsApi.enregistrer(valeurs);
    remplacer(r);
    setFormulaire(null);
    toast.succes(
      valeurs.id ? "La réservation a été modifiée." : `${r.reference} créée pour ${montant(r.montantTotal)}. Elle est en attente de confirmation.`,
      "Enregistré"
    );
  };

  const confirmerResa = async (r) => {
    const ok = await confirmer({
      titre: `Confirmer la réservation ${r.reference} ?`,
      message: `Le séjour de ${r.locataire?.nomComplet} à « ${r.appartement?.nom} » (${periode(r.dateDebut, r.dateFin)}) sera confirmé et le contrat généré.`,
      libelleConfirmer: "Confirmer",
    });
    if (!ok) return;
    setAction(`confirmer-${r.id}`);
    try {
      remplacer(await reservationsApi.confirmer(r.id));
      toast.succes("Réservation confirmée. Le contrat est disponible.");
    } catch (e) {
      toast.erreur(e.message);
    } finally {
      setAction(null);
    }
  };

  const annulerResa = async (r) => {
    const reponse = await confirmer({
      titre: `Annuler la réservation ${r.reference} ?`,
      message: (
        <>
          Cette action est définitive. Les dates du {periode(r.dateDebut, r.dateFin)} seront libérées.
          {r.montantPaye > 0 && (
            <span className="mt-2 block font-medium text-amber-800">
              Attention : {montant(r.montantPaye)} ont déjà été encaissés. Pensez au remboursement éventuel.
            </span>
          )}
        </>
      ),
      libelleConfirmer: "Annuler la réservation",
      libelleAnnuler: "Ne pas annuler",
      danger: true,
      motif: true,
      libelleMotif: "Motif de l'annulation (facultatif)",
    });
    if (!reponse) return;
    setAction(`annuler-${r.id}`);
    try {
      remplacer(await reservationsApi.annuler(r.id, reponse.motif));
      toast.succes("La réservation a été annulée.");
    } catch (e) {
      toast.erreur(e.message);
    } finally {
      setAction(null);
    }
  };

  const colonnes = [
    {
      cle: "ref",
      titre: "Réservation",
      mobile: "titre",
      rendu: (r) => (
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-semibold">
            <span className="truncate">{r.locataire?.nomComplet}</span>
            {r.origine === "site" && r.statut === "en_attente" && <Badge ton="ambre">Demande en ligne</Badge>}
          </p>
          <p className="truncate text-sm text-encre/55">{r.reference} · {r.appartement?.nom}</p>
        </div>
      ),
    },
    {
      cle: "dates",
      titre: "Séjour",
      rendu: (r) => (
        <div>
          <p>{periode(r.dateDebut, r.dateFin)}</p>
          <p className="text-xs text-encre/50">{pluriel(nombreNuits(r.dateDebut, r.dateFin), "nuit")}</p>
        </div>
      ),
    },
    { cle: "statut", titre: "Statut", rendu: (r) => <BadgeStatut statut={r.statut} type="reservation" /> },
    { cle: "total", titre: "Montant", alignDroite: true, rendu: (r) => <span className="font-semibold">{montant(r.montantTotal)}</span> },
    {
      cle: "reste",
      titre: "Reste dû",
      alignDroite: true,
      rendu: (r) =>
        r.resteDu > 0 ? (
          <span className={`font-semibold ${r.enRetard ? "text-red-700" : "text-amber-700"}`}>{montant(r.resteDu)}</span>
        ) : r.statut === "annulee" ? (
          <span className="text-encre/40">—</span>
        ) : (
          <Badge ton="vert">Soldé</Badge>
        ),
    },
  ];

  return (
    <>
      <EnTetePage
        titre="Réservations"
        description="Créez une réservation, confirmez-la pour générer le contrat, ou annulez-la."
        actions={<Button icone={Plus} onClick={() => setFormulaire({})} disabled={!donnees}>Nouvelle réservation</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Filtres options={filtres} valeur={filtre} onChange={setFiltre} label="Filtrer par statut" />
        <Recherche valeur={recherche} onChange={setRecherche} placeholder="Référence, locataire, logement…" className="xl:w-72" />
      </div>

      <Carte className="overflow-hidden">
        {erreur ? (
          <div className="p-5"><BlocErreur message={erreur.message} onReessayer={recharger} /></div>
        ) : chargement ? (
          <Chargement message="Chargement des réservations…" />
        ) : (
          <Tableau
              bascule="xl"
            colonnes={colonnes}
            lignes={visibles}
            surLigne={(r) => setDetailId(r.id)}
            actions={(r) =>
              r.statut === "en_attente" ? (
                <Button taille="sm" icone={CheckCircle2} chargement={action === `confirmer-${r.id}`} onClick={() => confirmerResa(r)}>
                  Confirmer
                </Button>
              ) : r.contrat ? (
                <Button taille="sm" variante="fantome" icone={FileText} onClick={() => setContrat(r)}>Contrat</Button>
              ) : null
            }
            vide={<EtatVide icone={CalendarRange} titre="Aucune réservation" message={q ? `Aucun résultat pour « ${recherche} ».` : "Aucune réservation dans cette catégorie."} />}
          />
        )}
      </Carte>

      {/* Détail d'une réservation */}
      <Modal
        ouvert={!!detail}
        onFermer={() => setDetailId(null)}
        titre={detail?.reference}
        description={detail && `Créée le ${date(detail.creeLe)}`}
        pied={
          detail && (
            <>
              {["en_attente", "confirmee"].includes(detail.statut) && (
                <Button variante="danger-doux" icone={Ban} chargement={action === `annuler-${detail.id}`} onClick={() => annulerResa(detail)}>
                  Annuler la réservation
                </Button>
              )}
              <div className="hidden flex-1 sm:block" />
              {detail.statut === "en_attente" && (
                <Button variante="secondaire" icone={Pencil} onClick={() => { setFormulaire(detail); setDetailId(null); }}>Modifier</Button>
              )}
              {detail.contrat && <Button variante="secondaire" icone={FileText} onClick={() => setContrat(detail)}>Contrat</Button>}
              {detail.statut === "confirmee" && detail.resteDu > 0 && (
                <Button variante="secondaire" icone={Wallet} href={`/admin/paiements?nouveau=1&reservation=${detail.id}`}>Encaisser</Button>
              )}
              {detail.statut === "en_attente" && (
                <Button icone={CheckCircle2} chargement={action === `confirmer-${detail.id}`} onClick={() => confirmerResa(detail)}>Confirmer</Button>
              )}
            </>
          )
        }
      >
        {detail && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeStatut statut={detail.statut} type="reservation" />
              {detail.enRetard && <Badge ton="rouge">Paiement en retard</Badge>}
              {detail.origine === "site" && <Badge ton="ambre">Demande en ligne</Badge>}
            </div>
            {detail.origine === "site" && detail.statut === "en_attente" && (
              <p className="rounded-xl bg-accent-50 p-3 text-sm text-accent-700 ring-1 ring-accent-100">
                Demande envoyée depuis le site. Vérifiez la fiche du locataire, puis confirmez : le contrat est généré
                et vous pourrez créer son accès à l&apos;espace locataire.
              </p>
            )}
            <dl className="divide-y divide-sable-200 rounded-2xl bg-sable-50 px-4 ring-1 ring-sable-200">
              <LigneInfo libelle="Locataire">{detail.locataire?.nomComplet}</LigneInfo>
              {detail.origine === "site" && (
                <LigneInfo libelle="Contact">
                  {detail.locataire?.email} · {detail.locataire?.telephone}
                </LigneInfo>
              )}
              <LigneInfo libelle="Logement">{detail.appartement?.nom}</LigneInfo>
              <LigneInfo libelle="Séjour">{periode(detail.dateDebut, detail.dateFin)} ({pluriel(nombreNuits(detail.dateDebut, detail.dateFin), "nuit")})</LigneInfo>
              <LigneInfo libelle="Occupants">{detail.nombreVoyageurs}</LigneInfo>
              <LigneInfo libelle="Loyer">{montant(detail.montantLoyer)}</LigneInfo>
              <LigneInfo libelle="Caution">{montant(detail.caution)}</LigneInfo>
              <LigneInfo libelle="Total">{montant(detail.montantTotal)}</LigneInfo>
              <LigneInfo libelle="Déjà payé">{montant(detail.montantPaye)}</LigneInfo>
              <LigneInfo libelle="Reste dû">
                <span className={detail.resteDu > 0 ? "text-red-700" : "text-emerald-700"}>{montant(detail.resteDu)}</span>
              </LigneInfo>
              <LigneInfo libelle="Échéance">{date(detail.dateEcheance)}</LigneInfo>
              {detail.contrat && <LigneInfo libelle="Contrat">{detail.contrat.numero}</LigneInfo>}
            </dl>
            {detail.motifAnnulation && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">Motif d&apos;annulation : {detail.motifAnnulation}</p>
            )}
            {detail.notes && <p className="rounded-xl bg-sable-100 p-3 text-sm">{detail.notes}</p>}
          </div>
        )}
      </Modal>

      {formulaire && donnees && (
        <FormulaireReservation
          reservation={formulaire}
          appartements={donnees.appartements}
          locataires={donnees.locataires}
          reservations={reservations}
          onFermer={() => setFormulaire(null)}
          onEnregistrer={enregistrer}
        />
      )}

      <ApercuDocument ouvert={!!contrat} onFermer={() => setContrat(null)} titre={`Contrat ${contrat?.contrat?.numero ?? ""}`}>
        {contrat && (
          <Contrat
            reservation={contrat}
            locataire={donnees?.locataires.find((l) => l.id === contrat.locataireId) || contrat.locataire}
          />
        )}
      </ApercuDocument>
    </>
  );
}
