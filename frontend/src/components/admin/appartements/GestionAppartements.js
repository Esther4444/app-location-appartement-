"use client";

import { useMemo, useState } from "react";
import { Archive, ArchiveRestore, Building2, Pencil, Plus } from "lucide-react";
import { appartementsApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useToast } from "@/components/ui/Toast";
import { useConfirmation } from "@/components/ui/Confirmation";
import Button from "@/components/ui/Button";
import { BadgeStatut } from "@/components/ui/Badge";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Carte, EnTetePage, EtatVide, Filtres, Photo, Recherche } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { montant } from "@/lib/format";
import FormulaireAppartement from "./FormulaireAppartement";

export default function GestionAppartements() {
  const { donnees, chargement, erreur, recharger, setDonnees } = useDonnees(() => appartementsApi.lister(), []);
  const [filtre, setFiltre] = useState("actifs");
  const [recherche, setRecherche] = useState("");
  const [edition, setEdition] = useState(null); // null | {} (création) | appartement
  const [actionEnCours, setActionEnCours] = useState(null);
  const toast = useToast();
  const confirmer = useConfirmation();

  const liste = useMemo(() => donnees || [], [donnees]);
  const compte = (fn) => liste.filter(fn).length;

  const filtres = [
    { valeur: "actifs", libelle: "En location", nombre: compte((a) => !a.archive) },
    { valeur: "libre", libelle: "Libres", nombre: compte((a) => a.statut === "libre") },
    { valeur: "reserve", libelle: "Réservés", nombre: compte((a) => a.statut === "reserve") },
    { valeur: "occupe", libelle: "Occupés", nombre: compte((a) => a.statut === "occupe") },
    { valeur: "archive", libelle: "Archivés", nombre: compte((a) => a.archive) },
  ];

  const q = recherche.trim().toLowerCase();
  const visibles = liste
    .filter((a) => (filtre === "actifs" ? !a.archive : a.statut === filtre))
    .filter((a) => !q || [a.nom, a.reference, a.ville, a.quartier, a.adresse].some((v) => v?.toLowerCase().includes(q)));

  const enregistrer = async (valeurs) => {
    const resultat = await appartementsApi.enregistrer(valeurs);
    setDonnees((l) => (valeurs.id ? l.map((a) => (a.id === resultat.id ? resultat : a)) : [...l, resultat]));
    toast.succes(valeurs.id ? "Les modifications ont été enregistrées." : `« ${resultat.nom} » a été ajouté.`, "Enregistré");
    setEdition(null);
  };

  const archiver = async (a) => {
    const restaurer = a.archive;
    const ok = await confirmer({
      titre: restaurer ? `Remettre « ${a.nom} » en location ?` : `Archiver « ${a.nom} » ?`,
      message: restaurer
        ? "L'appartement sera de nouveau visible sur la page d'accueil et réservable."
        : "L'appartement ne sera plus proposé à la location ni visible sur la page d'accueil. Son historique (réservations, paiements) est conservé et vous pourrez le restaurer à tout moment.",
      libelleConfirmer: restaurer ? "Restaurer" : "Archiver",
      danger: !restaurer,
    });
    if (!ok) return;
    setActionEnCours(a.id);
    try {
      const resultat = await appartementsApi.archiver(a.id, !restaurer);
      setDonnees((l) => l.map((x) => (x.id === a.id ? resultat : x)));
      toast.succes(restaurer ? "L'appartement est de nouveau en location." : "L'appartement a été archivé.");
    } catch (e) {
      toast.erreur(e.message);
    } finally {
      setActionEnCours(null);
    }
  };

  const colonnes = [
    {
      cle: "nom",
      titre: "Appartement",
      mobile: "titre",
      rendu: (a) => (
        <div className="flex items-center gap-3">
          <Photo src={a.photo} alt="" className="size-12 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{a.nom}</p>
            <p className="truncate text-sm text-encre/55">{a.reference} · {a.adresse}</p>
          </div>
        </div>
      ),
    },
    { cle: "type", titre: "Type", rendu: (a) => `${a.type} · ${a.surface} m²` },
    { cle: "ville", titre: "Ville", rendu: (a) => a.quartier ? `${a.quartier}, ${a.ville}` : a.ville, mobile: "masque" },
    {
      cle: "tarif",
      titre: "Tarif",
      alignDroite: true,
      rendu: (a) => (
        <span className="font-semibold">
          {montant(a.tarif)} <span className="font-normal text-encre/50">/ {a.periodicite}</span>
        </span>
      ),
    },
    { cle: "statut", titre: "Statut", rendu: (a) => <BadgeStatut statut={a.statut} /> },
  ];

  return (
    <>
      <EnTetePage
        titre="Appartements"
        description="Ajoutez, modifiez ou archivez vos logements. Le statut est calculé à partir des réservations."
        actions={<Button icone={Plus} onClick={() => setEdition({})}>Ajouter un appartement</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Filtres options={filtres} valeur={filtre} onChange={setFiltre} label="Filtrer par statut" />
        <Recherche valeur={recherche} onChange={setRecherche} placeholder="Rechercher un appartement…" className="lg:w-72" />
      </div>

      <Carte className="overflow-hidden">
        {erreur ? (
          <div className="p-5"><BlocErreur message={erreur.message} onReessayer={recharger} /></div>
        ) : chargement ? (
          <Chargement message="Chargement des appartements…" />
        ) : (
          <Tableau
              bascule="xl"
            colonnes={colonnes}
            lignes={visibles}
            actions={(a) => (
              <>
                {!a.archive && (
                  <Button variante="fantome" taille="sm" icone={Pencil} onClick={() => setEdition(a)}>Modifier</Button>
                )}
                <Button
                  variante={a.archive ? "secondaire" : "fantome"}
                  taille="sm"
                  icone={a.archive ? ArchiveRestore : Archive}
                  chargement={actionEnCours === a.id}
                  onClick={() => archiver(a)}
                >
                  {a.archive ? "Restaurer" : "Archiver"}
                </Button>
              </>
            )}
            vide={
              <EtatVide
                icone={Building2}
                titre={q ? "Aucun résultat" : "Aucun appartement dans cette catégorie"}
                message={q ? `Aucun appartement ne correspond à « ${recherche} ».` : undefined}
                action={!q && filtre === "actifs" && <Button icone={Plus} onClick={() => setEdition({})}>Ajouter un appartement</Button>}
              />
            }
          />
        )}
      </Carte>

      {edition && <FormulaireAppartement appartement={edition} onFermer={() => setEdition(null)} onEnregistrer={enregistrer} />}
    </>
  );
}
