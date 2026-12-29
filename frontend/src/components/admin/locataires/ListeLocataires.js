"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Plus, Users } from "lucide-react";
import { locatairesApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { BlocErreur, Chargement } from "@/components/ui/Chargement";
import { Avatar, Carte, EnTetePage, EtatVide, Filtres, Recherche } from "@/components/ui/Elements";
import Tableau from "@/components/ui/Tableau";
import { montant } from "@/lib/format";
import FormulaireLocataire from "./FormulaireLocataire";

export default function ListeLocataires() {
  const router = useRouter();
  const toast = useToast();
  const { donnees, chargement, erreur, recharger, setDonnees } = useDonnees(() => locatairesApi.lister(), []);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("tous");
  const [creation, setCreation] = useState(false);

  const liste = useMemo(() => donnees || [], [donnees]);
  const q = recherche.trim().toLowerCase();
  const visibles = liste
    .filter((l) =>
      filtre === "encours" ? l.enCours : filtre === "solde" ? l.resteDu > 0 : filtre === "sansacces" ? !l.acces?.actif : true
    )
    .filter((l) => !q || [l.nomComplet, l.email, l.telephone].some((v) => v?.toLowerCase().includes(q)))
    .sort((a, b) => a.nom.localeCompare(b.nom));

  const enregistrer = async (valeurs) => {
    const nouveau = await locatairesApi.enregistrer(valeurs);
    setDonnees((l) => [...l, nouveau]);
    setCreation(false);
    toast.succes(`${nouveau.nomComplet} a été ajouté(e). Vous pouvez maintenant lui créer un accès.`, "Locataire créé");
    router.push(`/admin/locataires/${nouveau.id}`);
  };

  const colonnes = [
    {
      cle: "nom",
      titre: "Locataire",
      mobile: "titre",
      rendu: (l) => (
        <div className="flex items-center gap-3">
          <Avatar nom={l.nomComplet} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{l.nomComplet}</p>
            <p className="truncate text-sm text-encre/55">{l.email}</p>
          </div>
        </div>
      ),
    },
    { cle: "telephone", titre: "Téléphone" },
    { cle: "nombreReservations", titre: "Séjours", rendu: (l) => l.nombreReservations },
    {
      cle: "situation",
      titre: "Situation",
      rendu: (l) => (l.enCours ? <Badge ton="ambre" point>Sur place</Badge> : <Badge>—</Badge>),
    },
    {
      cle: "acces",
      titre: "Accès",
      rendu: (l) => (l.acces?.actif ? <Badge ton="vert" point>Actif</Badge> : <Badge ton="neutre">Non créé</Badge>),
    },
    {
      cle: "resteDu",
      titre: "Reste dû",
      alignDroite: true,
      rendu: (l) => <span className={l.resteDu > 0 ? "font-semibold text-red-700" : "text-encre/50"}>{montant(l.resteDu)}</span>,
    },
    { cle: "fleche", titre: "", mobile: "masque", rendu: () => <ChevronRight className="ml-auto size-4 text-encre/30" /> },
  ];

  return (
    <>
      <EnTetePage
        titre="Locataires"
        description="Fiches, historique des séjours et accès à l'espace locataire."
        actions={<Button icone={Plus} onClick={() => setCreation(true)}>Nouveau locataire</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Filtres
          valeur={filtre}
          onChange={setFiltre}
          options={[
            { valeur: "tous", libelle: "Tous", nombre: liste.length },
            { valeur: "encours", libelle: "Sur place", nombre: liste.filter((l) => l.enCours).length },
            { valeur: "solde", libelle: "Avec solde dû", nombre: liste.filter((l) => l.resteDu > 0).length },
            { valeur: "sansacces", libelle: "Sans accès", nombre: liste.filter((l) => !l.acces?.actif).length },
          ]}
        />
        <Recherche valeur={recherche} onChange={setRecherche} placeholder="Nom, e-mail, téléphone…" className="lg:w-72" />
      </div>

      <Carte className="overflow-hidden">
        {erreur ? (
          <div className="p-5"><BlocErreur message={erreur.message} onReessayer={recharger} /></div>
        ) : chargement ? (
          <Chargement message="Chargement des locataires…" />
        ) : (
          <Tableau
            colonnes={colonnes}
            lignes={visibles}
            surLigne={(l) => router.push(`/admin/locataires/${l.id}`)}
            vide={<EtatVide icone={Users} titre="Aucun locataire trouvé" message={q ? `Aucun résultat pour « ${recherche} ».` : undefined} />}
          />
        )}
      </Carte>

      {creation && <FormulaireLocataire onFermer={() => setCreation(false)} onEnregistrer={enregistrer} />}
    </>
  );
}
