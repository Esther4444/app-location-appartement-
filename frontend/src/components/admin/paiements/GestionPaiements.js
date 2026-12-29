"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Banknote, CalendarRange, Hourglass, Plus, Receipt, Wallet } from "lucide-react";
import { paiementsApi, reservationsApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { MODES_PAIEMENT } from "@/components/ui/Badge";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Carte, CarteStat, EnTetePage, EtatVide, Onglets, Recherche } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { ApercuDocument, Quittance } from "@/components/documents/Documents";
import { date, montant, periode } from "@/lib/format";
import { aujourdhui } from "@/lib/calculs";
import FormulairePaiement from "./FormulairePaiement";

const charger = async () => {
  const [paiements, reservations] = await Promise.all([paiementsApi.lister(), reservationsApi.lister()]);
  return { paiements, reservations };
};

export default function GestionPaiements() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const { donnees, chargement, erreur, recharger } = useDonnees(charger, []);
  const [onglet, setOnglet] = useState("paiements");
  const [recherche, setRecherche] = useState("");
  const [formulaire, setFormulaire] = useState(null);
  const [quittance, setQuittance] = useState(null);

  useEffect(() => {
    if (params.get("nouveau")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormulaire({ reservationId: params.get("reservation") || "" });
      router.replace("/admin/paiements", { scroll: false });
    }
  }, [params, router]);

  const paiements = useMemo(() => donnees?.paiements || [], [donnees]);
  const soldes = useMemo(
    () => (donnees?.reservations || []).filter((r) => r.statut !== "annulee" && r.resteDu > 0).sort((a, b) => a.dateEcheance.localeCompare(b.dateEcheance)),
    [donnees]
  );

  const q = recherche.trim().toLowerCase();
  const paiementsVisibles = paiements.filter(
    (p) => !q || [p.reference, p.reservation?.reference, p.reservation?.locataire?.nomComplet, p.quittance?.numero].some((v) => v?.toLowerCase().includes(q))
  );
  const soldesVisibles = soldes.filter(
    (r) => !q || [r.reference, r.locataire?.nomComplet, r.appartement?.nom].some((v) => v?.toLowerCase().includes(q))
  );

  const totalMois = useMemo(() => {
    if (!donnees) return 0;
    const m = aujourdhui().slice(0, 7);
    return paiements.filter((p) => p.date.startsWith(m)).reduce((s, p) => s + p.montant, 0);
  }, [donnees, paiements]);
  const totalReste = soldes.reduce((s, r) => s + r.resteDu, 0);

  const enregistrer = async (valeurs) => {
    const p = await paiementsApi.enregistrer(valeurs);
    setFormulaire(null);
    toast.succes(`${montant(p.montant)} encaissés. Quittance ${p.quittance.numero} disponible.`, "Paiement enregistré");
    await recharger({ silencieux: true });
    setQuittance(p);
  };

  return (
    <>
      <EnTetePage
        titre="Paiements"
        description="Enregistrez les paiements reçus, suivez le reste dû et éditez les quittances."
        actions={<Button icone={Plus} onClick={() => setFormulaire({})} disabled={!donnees}>Saisir un paiement</Button>}
      />

      {erreur ? (
        <BlocErreur message={erreur.message} onReessayer={recharger} />
      ) : chargement || !donnees ? (
        <Carte><Chargement message="Chargement des paiements…" /></Carte>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <CarteStat libelle="Encaissé ce mois-ci" valeur={montant(totalMois)} icone={Banknote} ton="vert" />
            <CarteStat libelle="Reste dû (tous dossiers)" valeur={montant(totalReste)} detail={`${soldes.length} réservation(s) avec un solde`} icone={Hourglass} ton="ambre" />
            <CarteStat libelle="Paiements enregistrés" valeur={paiements.length} detail={paiements.length ? `dernier le ${date(paiements[0].date)}` : undefined} icone={Receipt} />
          </div>

          <Carte className="overflow-hidden">
            <div className="flex flex-col gap-3 px-4 pt-2 sm:flex-row sm:items-end sm:justify-between">
              <Onglets
                actif={onglet}
                onChange={setOnglet}
                onglets={[
                  { valeur: "paiements", libelle: "Paiements reçus", icone: Wallet, nombre: paiements.length },
                  { valeur: "soldes", libelle: "Reste dû", icone: Hourglass, nombre: soldes.length },
                ]}
              />
              <Recherche valeur={recherche} onChange={setRecherche} placeholder="Rechercher…" className="pb-3 sm:w-64" />
            </div>

            {onglet === "paiements" ? (
              <Tableau
              bascule="xl"
                lignes={paiementsVisibles}
                colonnes={[
                  {
                    cle: "loc",
                    titre: "Locataire",
                    mobile: "titre",
                    rendu: (p) => (
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{p.reservation?.locataire?.nomComplet}</p>
                        <p className="truncate text-sm text-encre/55">{p.reservation?.reference} · {p.reservation?.appartement?.nom}</p>
                      </div>
                    ),
                  },
                  { cle: "date", titre: "Date", rendu: (p) => date(p.date) },
                  { cle: "mode", titre: "Mode", rendu: (p) => MODES_PAIEMENT[p.mode] || p.mode },
                  { cle: "quittance", titre: "Quittance", rendu: (p) => <span className="font-mono text-xs">{p.quittance?.numero}</span>, mobile: "masque" },
                  { cle: "montant", titre: "Montant", alignDroite: true, rendu: (p) => <span className="font-semibold text-emerald-700">+ {montant(p.montant)}</span> },
                ]}
                actions={(p) => (
                  <Button variante="fantome" taille="sm" icone={Receipt} onClick={() => setQuittance(p)}>Quittance</Button>
                )}
                vide={<EtatVide icone={Wallet} titre="Aucun paiement" message={q ? `Aucun résultat pour « ${recherche} ».` : "Les paiements enregistrés apparaîtront ici."} />}
              />
            ) : (
              <Tableau
              bascule="xl"
                lignes={soldesVisibles}
                colonnes={[
                  {
                    cle: "loc",
                    titre: "Réservation",
                    mobile: "titre",
                    rendu: (r) => (
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{r.locataire?.nomComplet}</p>
                        <p className="truncate text-sm text-encre/55">{r.reference} · {r.appartement?.nom}</p>
                      </div>
                    ),
                  },
                  { cle: "sejour", titre: "Séjour", rendu: (r) => periode(r.dateDebut, r.dateFin) },
                  { cle: "echeance", titre: "Échéance", rendu: (r) => <span className={r.enRetard ? "font-semibold text-red-700" : ""}>{date(r.dateEcheance)}</span> },
                  { cle: "paye", titre: "Payé", alignDroite: true, rendu: (r) => `${montant(r.montantPaye)} / ${montant(r.montantTotal)}` },
                  { cle: "reste", titre: "Reste dû", alignDroite: true, rendu: (r) => <span className="font-semibold text-red-700">{montant(r.resteDu)}</span> },
                ]}
                actions={(r) => (
                  <Button taille="sm" variante="secondaire" icone={Plus} onClick={() => setFormulaire({ reservationId: r.id })}>Encaisser</Button>
                )}
                vide={<EtatVide icone={CalendarRange} titre="Aucun solde en attente" message="Toutes les réservations sont soldées." />}
              />
            )}
          </Carte>
        </>
      )}

      {formulaire && donnees && (
        <FormulairePaiement
          reservations={donnees.reservations}
          reservationId={formulaire.reservationId}
          onFermer={() => setFormulaire(null)}
          onEnregistrer={enregistrer}
        />
      )}

      <ApercuDocument ouvert={!!quittance} onFermer={() => setQuittance(null)} titre={`Quittance ${quittance?.quittance?.numero ?? ""}`}>
        {quittance && <Quittance paiement={quittance} reservation={quittance.reservation} />}
      </ApercuDocument>
    </>
  );
}
