"use client";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, ResumeErreurs, Textarea } from "@/components/ui/Champ";
import { useFormulaire } from "@/hooks/useFormulaire";
import { regles } from "@/lib/validation";

const VIDE = { prenom: "", nom: "", email: "", telephone: "", profession: "", pieceIdentite: "", adresse: "", notes: "" };

const SCHEMA = {
  prenom: [regles.requis("Le prénom est obligatoire.")],
  nom: [regles.requis("Le nom est obligatoire.")],
  email: [regles.requis("L'adresse e-mail est obligatoire : elle sert d'identifiant de connexion."), regles.email()],
  telephone: [regles.requis("Le téléphone est obligatoire."), regles.telephone()],
  pieceIdentite: [regles.requis("Indiquez le type et le numéro de la pièce d'identité.")],
};

export default function FormulaireLocataire({ locataire, onFermer, onEnregistrer }) {
  const edition = !!locataire?.id;
  const f = useFormulaire({ ...VIDE, ...locataire }, SCHEMA);

  const enregistrer = f.soumettre((v) =>
    onEnregistrer({
      id: v.id,
      prenom: v.prenom.trim(),
      nom: v.nom.trim(),
      email: v.email.trim(),
      telephone: v.telephone.trim(),
      profession: v.profession.trim(),
      pieceIdentite: v.pieceIdentite.trim(),
      adresse: v.adresse.trim(),
      notes: v.notes,
    })
  );

  return (
    <Modal
      ouvert
      onFermer={onFermer}
      fermable={!f.envoi}
      titre={edition ? `Modifier ${locataire.prenom} ${locataire.nom}` : "Nouveau locataire"}
      description="Les champs marqués d'un * sont obligatoires."
      pied={
        <>
          <Button variante="secondaire" onClick={onFermer} disabled={f.envoi}>Annuler</Button>
          <Button type="submit" form="form-locataire" chargement={f.envoi}>
            {f.envoi ? "Enregistrement…" : edition ? "Enregistrer" : "Créer le locataire"}
          </Button>
        </>
      }
    >
      <form id="form-locataire" onSubmit={enregistrer} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><ResumeErreurs message={f.erreurGlobale} /></div>
        <Input label="Prénom" requis autoComplete="off" {...f.champ("prenom")} />
        <Input label="Nom" requis autoComplete="off" {...f.champ("nom")} />
        <Input label="Adresse e-mail" type="email" requis aide="Servira d'identifiant pour l'espace locataire." {...f.champ("email")} />
        <Input label="Téléphone" type="tel" requis placeholder="077 12 34 56" {...f.champ("telephone")} />
        <Input label="Pièce d'identité" requis placeholder="CNI 01234567" {...f.champ("pieceIdentite")} />
        <Input label="Profession" {...f.champ("profession")} />
        <Input className="sm:col-span-2" label="Adresse actuelle" {...f.champ("adresse")} />
        <Textarea className="sm:col-span-2" label="Notes internes" rows={2} aide="Visibles uniquement par le propriétaire." {...f.champ("notes")} />
      </form>
    </Modal>
  );
}
