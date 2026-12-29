"use client";

import { Check } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, ResumeErreurs, Select, Textarea } from "@/components/ui/Champ";
import { useFormulaire } from "@/hooks/useFormulaire";
import { regles } from "@/lib/validation";
import { SYMBOLE_DEVISE } from "@/lib/config";

const EQUIPEMENTS = [
  "Wi-Fi", "Climatisation", "Chauffage", "Cuisine équipée", "Lave-linge", "Lave-vaisselle",
  "Smart TV", "Balcon", "Terrasse", "Jardin", "Parking", "Ascenseur", "Bureau",
];

const VIDE = {
  reference: "", nom: "", type: "T2", adresse: "", quartier: "", ville: "",
  surface: "", chambres: 1, capacite: 2, tarif: "", periodicite: "nuit", caution: "",
  description: "", equipements: [], photo: "",
};

const SCHEMA = {
  reference: [regles.requis("Indiquez une référence (ex. APT-008).")],
  nom: [regles.requis("Donnez un nom à l'appartement."), regles.longueurMin(3)],
  type: [regles.requis()],
  adresse: [regles.requis("L'adresse est obligatoire.")],
  ville: [regles.requis("La ville est obligatoire.")],
  surface: [regles.requis("Indiquez la surface."), regles.positif("La surface doit être supérieure à 0 m²."), regles.max(1000, "La surface semble trop grande (1000 m² maximum).")],
  chambres: [regles.requis(), regles.entier(), regles.min(0, "Le nombre de chambres ne peut pas être négatif.")],
  capacite: [regles.requis("Indiquez la capacité d'accueil."), regles.entier(), regles.min(1, "La capacité doit être d'au moins 1 personne.")],
  tarif: [regles.requis("Le tarif est obligatoire."), regles.positif("Le tarif doit être supérieur à 0.")],
  periodicite: [regles.requis()],
  caution: [regles.min(0, "La caution ne peut pas être négative.")],
  photo: [(v) => (!v || /^https?:\/\/.+/i.test(v) ? null : "L'adresse de la photo doit commencer par http:// ou https://.")],
};

export default function FormulaireAppartement({ appartement, onFermer, onEnregistrer }) {
  const edition = !!appartement?.id;
  const f = useFormulaire({ ...VIDE, ...appartement }, SCHEMA);

  const basculerEquipement = (e) =>
    f.changer("equipements", f.valeurs.equipements.includes(e) ? f.valeurs.equipements.filter((x) => x !== e) : [...f.valeurs.equipements, e]);

  const enregistrer = f.soumettre((v) =>
    onEnregistrer({
      ...v,
      reference: v.reference.trim().toUpperCase(),
      nom: v.nom.trim(),
      surface: Number(v.surface),
      chambres: Number(v.chambres),
      capacite: Number(v.capacite),
      tarif: Number(v.tarif),
      caution: Number(v.caution) || 0,
    })
  );

  return (
    <Modal
      ouvert
      onFermer={onFermer}
      fermable={!f.envoi}
      taille="lg"
      titre={edition ? `Modifier « ${appartement.nom} »` : "Ajouter un appartement"}
      description="Les champs marqués d'un * sont obligatoires."
      pied={
        <>
          <Button variante="secondaire" onClick={onFermer} disabled={f.envoi}>Annuler</Button>
          <Button type="submit" form="form-appartement" chargement={f.envoi}>
            {f.envoi ? "Enregistrement…" : edition ? "Enregistrer les modifications" : "Ajouter l'appartement"}
          </Button>
        </>
      }
    >
      <form id="form-appartement" onSubmit={enregistrer} noValidate className="space-y-6">
        <ResumeErreurs message={f.erreurGlobale} />

        <fieldset className="grid gap-4 sm:grid-cols-6">
          <legend className="mb-3 text-sm font-bold uppercase tracking-wide text-encre/45">Identification</legend>
          <Input className="sm:col-span-2" label="Référence" requis placeholder="APT-008" {...f.champ("reference")} />
          <Input className="sm:col-span-4" label="Nom" requis placeholder="Le Belvédère" {...f.champ("nom")} />
          <Select className="sm:col-span-2" label="Type" requis {...f.champ("type")}>
            {["Studio", "T1", "T2", "T3", "T4", "T5"].map((t) => <option key={t}>{t}</option>)}
          </Select>
          <Input className="sm:col-span-4" label="Adresse" requis placeholder="12 rue des Lilas" {...f.champ("adresse")} />
          <Input className="sm:col-span-3" label="Quartier" {...f.champ("quartier")} />
          <Input className="sm:col-span-3" label="Ville" requis {...f.champ("ville")} />
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-3 text-sm font-bold uppercase tracking-wide text-encre/45">Caractéristiques</legend>
          <Input label="Surface (m²)" type="number" min="1" inputMode="decimal" requis {...f.champ("surface", { type: "nombre" })} />
          <Input label="Chambres" type="number" min="0" inputMode="numeric" requis aide="0 pour un studio" {...f.champ("chambres", { type: "nombre" })} />
          <Input label="Capacité (pers.)" type="number" min="1" inputMode="numeric" requis {...f.champ("capacite", { type: "nombre" })} />
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-3 text-sm font-bold uppercase tracking-wide text-encre/45">Tarif</legend>
          <Input label={`Tarif (${SYMBOLE_DEVISE})`} type="number" min="0" inputMode="decimal" requis {...f.champ("tarif", { type: "nombre" })} />
          <Select label="Facturation" requis {...f.champ("periodicite")}>
            <option value="nuit">Par nuit</option>
            <option value="mois">Par mois</option>
          </Select>
          <Input label={`Caution (${SYMBOLE_DEVISE})`} type="number" min="0" inputMode="decimal" {...f.champ("caution", { type: "nombre" })} />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-bold uppercase tracking-wide text-encre/45">Équipements</legend>
          <div className="flex flex-wrap gap-2">
            {EQUIPEMENTS.map((e) => {
              const actif = f.valeurs.equipements.includes(e);
              return (
                <button
                  key={e}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => basculerEquipement(e)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                    actif ? "bg-brand-700 text-white" : "bg-sable-100 text-encre/70 hover:bg-sable-200"
                  }`}
                >
                  {actif && <Check className="size-3.5" aria-hidden />}
                  {e}
                </button>
              );
            })}
          </div>
        </fieldset>

        <Textarea label="Description" rows={3} placeholder="Points forts, étage, exposition…" {...f.champ("description")} />
        <Input label="Photo (adresse URL)" type="url" placeholder="https://…" aide="Le téléversement d'images sera géré par l'API Laravel." {...f.champ("photo")} />
      </form>
    </Modal>
  );
}
