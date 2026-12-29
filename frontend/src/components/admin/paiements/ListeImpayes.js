"use client";

import { AlertOctagon, Mail, PartyPopper, Phone, Plus } from "lucide-react";
import { paiementsApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Carte, CarteStat, EnTetePage, EtatVide } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { date, montant, pluriel } from "@/lib/format";

const gravite = (j) => (j > 30 ? { ton: "rouge", libelle: "Critique" } : j > 7 ? { ton: "ambre", libelle: "À relancer" } : { ton: "neutre", libelle: "Récent" });

function lienRelance(r) {
  const sujet = `Rappel de paiement — réservation ${r.reference}`;
  const corps = `Bonjour ${r.locataire?.nomComplet},\n\nSauf erreur de notre part, un solde de ${montant(r.resteDu)} reste à régler pour votre séjour à « ${r.appartement?.nom} » (échéance du ${date(r.dateEcheance)}).\n\nMerci de procéder au règlement dans les meilleurs délais.\n\nCordialement,\nLes Résidences B&B`;
  return `mailto:${r.locataire?.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
}

export default function ListeImpayes() {
  const { donnees, chargement, erreur, recharger } = useDonnees(() => paiementsApi.impayes(), []);
  const liste = donnees || [];
  const total = liste.reduce((s, r) => s + r.resteDu, 0);

  return (
    <>
      <EnTetePage titre="Impayés" description="Réservations confirmées dont l'échéance est passée et le solde non réglé." />

      {erreur ? (
        <BlocErreur message={erreur.message} onReessayer={recharger} />
      ) : chargement ? (
        <Carte><Chargement message="Recherche des impayés…" /></Carte>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <CarteStat libelle="Total des impayés" valeur={montant(total)} icone={AlertOctagon} accent />
            <CarteStat libelle="Dossiers en retard" valeur={liste.length} ton="rouge" icone={AlertOctagon} />
            <CarteStat libelle="Retard maximum" valeur={liste.length ? pluriel(liste[0].joursRetard, "jour") : "—"} ton="ambre" icone={AlertOctagon} />
          </div>
          <Carte className="overflow-hidden">
            <Tableau
              bascule="xl"
              lignes={liste}
              colonnes={[
                {
                  cle: "loc",
                  titre: "Locataire",
                  mobile: "titre",
                  rendu: (r) => (
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{r.locataire?.nomComplet}</p>
                      <p className="truncate text-sm text-encre/55">{r.reference} · {r.appartement?.nom}</p>
                    </div>
                  ),
                },
                { cle: "echeance", titre: "Échéance", rendu: (r) => date(r.dateEcheance) },
                {
                  cle: "retard",
                  titre: "Retard",
                  rendu: (r) => {
                    const g = gravite(r.joursRetard);
                    return (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums">{pluriel(r.joursRetard, "jour")}</span>
                        <Badge ton={g.ton}>{g.libelle}</Badge>
                      </div>
                    );
                  },
                },
                { cle: "paye", titre: "Déjà payé", alignDroite: true, rendu: (r) => montant(r.montantPaye) },
                { cle: "reste", titre: "Reste dû", alignDroite: true, rendu: (r) => <span className="font-semibold text-red-700">{montant(r.resteDu)}</span> },
              ]}
              actions={(r) => (
                <>
                  <Button variante="fantome" taille="icone" href={`tel:${r.locataire?.telephone?.replace(/\s/g, "")}`} aria-label={`Appeler ${r.locataire?.nomComplet}`}>
                    <Phone className="size-4" />
                  </Button>
                  <Button variante="fantome" taille="sm" icone={Mail} href={lienRelance(r)}>Relancer</Button>
                  <Button variante="secondaire" taille="sm" icone={Plus} href={`/admin/paiements?nouveau=1&reservation=${r.id}`}>Encaisser</Button>
                </>
              )}
              vide={<EtatVide icone={PartyPopper} titre="Aucun impayé" message="Tous les soldes arrivés à échéance ont été réglés." />}
            />
          </Carte>
        </>
      )}
    </>
  );
}
