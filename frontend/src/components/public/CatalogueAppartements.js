"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, BedDouble, CalendarCheck, Check, CircleCheck, MapPin, Maximize2, Send, Users } from "lucide-react";
import { publicApi } from "@/services";
import { useDonnees } from "@/hooks/useDonnees";
import { BadgeStatut } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { BlocErreur, Squelette } from "@/components/ui/Chargement";
import { EtatVide, Filtres, Photo } from "@/components/ui/Elements";
import { date, montant } from "@/lib/format";
import FormulaireDemande, { ID_FORMULAIRE_DEMANDE } from "./FormulaireDemande";

const unite = (p) => (p === "mois" ? "/ mois" : "/ nuit");

function ListeCoches({ elements, sombre = false }) {
  return (
    <ul className={`mt-6 space-y-2.5 text-sm ${sombre ? "text-brand-50" : ""}`}>
      {elements.map((t) => (
        <li key={t} className="flex gap-2">
          <Check className={`size-4 shrink-0 ${sombre ? "text-accent-300" : "text-brand-600"}`} aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  );
}

function CarteAppartement({ a, onOuvrir }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-carte ring-1 ring-sable-200/80 transition-shadow hover:shadow-flottant">
      <button onClick={onOuvrir} className="relative block aspect-[4/3] overflow-hidden text-left" aria-label={`Voir ${a.nom}`}>
        <Photo src={a.photo} alt={a.nom} className="size-full transition-transform duration-500 group-hover:scale-[1.04]" />
        <span className="absolute left-3 top-3">
          <BadgeStatut statut={a.statut} />
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-brand-900 backdrop-blur">
          {a.type}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold leading-snug">{a.nom}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-encre/55">
              <MapPin className="size-3.5" aria-hidden /> {a.quartier}, {a.ville}
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="block font-display text-xl font-semibold text-brand-800">{montant(a.tarif)}</span>
            <span className="text-xs text-encre/50">{unite(a.periodicite)}</span>
          </p>
        </div>
        <ul className="mb-5 mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-encre/65">
          <li className="flex items-center gap-1.5"><Maximize2 className="size-3.5" aria-hidden />{a.surface} m²</li>
          <li className="flex items-center gap-1.5"><BedDouble className="size-3.5" aria-hidden />{a.chambres === 0 ? "Studio" : `${a.chambres} ch.`}</li>
          <li className="flex items-center gap-1.5"><Users className="size-3.5" aria-hidden />{a.capacite} pers.</li>
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-sable-200 pt-4">
          <p className="text-sm text-encre/60">
            {a.statut === "occupe" && a.disponibleLe ? (
              <>Libre à partir du <span className="font-semibold text-encre">{date(a.disponibleLe)}</span></>
            ) : a.statut === "reserve" && a.prochaineArrivee ? (
              <>Disponible jusqu&apos;au <span className="font-semibold text-encre">{date(a.prochaineArrivee)}</span></>
            ) : a.statut === "libre" ? (
              <span className="font-semibold text-emerald-700">Disponible maintenant</span>
            ) : (
              "Disponibilités sur demande"
            )}
          </p>
          <Button variante="secondaire" taille="sm" onClick={onOuvrir}>Détails</Button>
        </div>
      </div>
    </article>
  );
}

export default function CatalogueAppartements() {
  const { donnees, chargement, erreur, recharger } = useDonnees(() => publicApi.appartements(), []);
  const [type, setType] = useState("tous");
  const [formule, setFormule] = useState("toutes");
  const [selection, setSelection] = useState(null);
  // Étapes de la fenêtre : "fiche" → "demande" (formulaire) → "envoyee" (confirmation)
  const [etape, setEtape] = useState("fiche");
  const [envoi, setEnvoi] = useState(false);
  const [demande, setDemande] = useState(null);

  const ouvrir = (a, etapeInitiale = "fiche") => {
    setSelection(a);
    setEtape(etapeInitiale);
    setDemande(null);
  };
  const fermer = () => {
    setSelection(null);
    // Une demande envoyée modifie les disponibilités : on recharge le catalogue.
    if (demande) recharger();
  };

  const liste = useMemo(() => donnees || [], [donnees]);
  const types = useMemo(() => [...new Set(liste.map((a) => a.type))].sort(), [liste]);
  const filtres = liste.filter(
    (a) => (type === "tous" || a.type === type) && (formule === "toutes" || a.periodicite === formule)
  );

  const tarifsNuit = liste.filter((a) => a.periodicite === "nuit").map((a) => a.tarif);
  const tarifsMois = liste.filter((a) => a.periodicite === "mois").map((a) => a.tarif);
  // « dès » n'a de sens que si les tarifs à la nuit diffèrent d'un logement à l'autre.
  const prixNuit = tarifsNuit.length
    ? `${new Set(tarifsNuit).size > 1 ? "dès " : ""}${montant(Math.min(...tarifsNuit))}`
    : "—";

  return (
    <>
      <section id="appartements" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-accent-600">Nos logements</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Appartements disponibles</h2>
              <p className="mt-2 max-w-xl text-encre/60">Statut mis à jour en temps réel : libre, réservé ou occupé.</p>
            </div>
            <div className="flex flex-col gap-2 md:items-end">
              <Filtres
                label="Type de logement"
                valeur={type}
                onChange={setType}
                options={[{ valeur: "tous", libelle: "Tous" }, ...types.map((t) => ({ valeur: t, libelle: t }))]}
              />
              {tarifsNuit.length > 0 && tarifsMois.length > 0 && (
                <Filtres
                  label="Formule"
                  valeur={formule}
                  onChange={setFormule}
                  options={[
                    { valeur: "toutes", libelle: "Toutes formules" },
                    { valeur: "nuit", libelle: "À la nuit" },
                    { valeur: "mois", libelle: "Au mois" },
                  ]}
                />
              )}
            </div>
          </div>

          <div className="mt-10">
            {erreur ? (
              <BlocErreur message={erreur.message} onReessayer={recharger} />
            ) : chargement ? (
              <div role="status" aria-label="Chargement des appartements" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="overflow-hidden rounded-3xl ring-1 ring-sable-200">
                    <Squelette className="aspect-[4/3] rounded-none" />
                    <div className="space-y-3 p-5">
                      <Squelette className="h-5 w-2/3" />
                      <Squelette className="h-4 w-1/2" />
                      <Squelette className="h-4 w-full" />
                    </div>
                  </div>
                ))}
                <span className="sr-only">Chargement des appartements…</span>
              </div>
            ) : filtres.length === 0 ? (
              <EtatVide titre="Aucun appartement ne correspond" message="Modifiez les filtres pour voir plus de logements." />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtres.map((a) => (
                  <CarteAppartement key={a.id} a={a} onOuvrir={() => ouvrir(a)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-accent-600">Tarifs</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Des prix clairs, sans surprise</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tarifsMois.length > 0 ? (
              <>
                <div className="rounded-3xl bg-white p-7 ring-1 ring-sable-200">
                  <p className="font-semibold text-encre/70">Séjour court</p>
                  <p className="mt-3 font-display text-4xl font-semibold text-brand-900">{prixNuit}</p>
                  <p className="text-sm text-encre/55">par nuit</p>
                  <ListeCoches elements={["Facturation à la nuit", "Linge et ménage inclus", "Idéal pour 1 à 30 nuits"]} />
                </div>
                <div className="relative rounded-3xl bg-brand-900 p-7 text-white shadow-flottant">
                  <span className="absolute right-5 top-5 rounded-full bg-accent-400 px-2.5 py-0.5 text-xs font-bold text-brand-950">Le plus choisi</span>
                  <p className="font-semibold text-brand-100">Séjour long</p>
                  <p className="mt-3 font-display text-4xl font-semibold">dès {montant(Math.min(...tarifsMois))}</p>
                  <p className="text-sm text-brand-100/70">par mois</p>
                  <ListeCoches sombre elements={["Facturation par mois entamé", "Charges et internet compris", "Contrat et quittances en ligne"]} />
                </div>
              </>
            ) : (
              // Tous les logements sont loués à la nuit : un seul tarif, puis ce qui est compris.
              <>
                <div className="relative rounded-3xl bg-brand-900 p-7 text-white shadow-flottant">
                  <p className="font-semibold text-brand-100">Tarif à la nuit</p>
                  <p className="mt-3 font-display text-4xl font-semibold">{prixNuit}</p>
                  <p className="text-sm text-brand-100/70">par nuit, quelle que soit la durée du séjour</p>
                  <ListeCoches sombre elements={["Une nuit ou plusieurs semaines", "Facturation au nombre de nuits", "Contrat et quittances en ligne"]} />
                </div>
                <div className="rounded-3xl bg-white p-7 ring-1 ring-sable-200">
                  <p className="font-semibold text-encre/70">Compris dans le prix</p>
                  <ListeCoches elements={["Linge de maison et ménage", "Charges et internet", "Appartement entièrement équipé"]} />
                </div>
              </>
            )}
            <div className="rounded-3xl bg-white p-7 ring-1 ring-sable-200 sm:col-span-2 lg:col-span-1">
              <p className="font-semibold text-encre/70">Conditions</p>
              <ul className="mt-4 space-y-3 text-sm text-encre/70">
                <li><span className="font-semibold text-encre">Caution :</span> demandée à la réservation, restituée après l&apos;état des lieux.</li>
                <li><span className="font-semibold text-encre">Paiement :</span> solde attendu au plus tard le jour de l&apos;arrivée.</li>
                <li><span className="font-semibold text-encre">Annulation :</span> gratuite jusqu&apos;à 7 jours avant l&apos;arrivée.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Modal
        ouvert={!!selection}
        onFermer={fermer}
        fermable={!envoi}
        titre={
          etape === "demande"
            ? `Demande de réservation — ${selection?.nom ?? ""}`
            : etape === "envoyee"
              ? "Demande envoyée"
              : selection?.nom
        }
        description={
          etape === "demande"
            ? "Sans engagement. Aucun compte n'est nécessaire."
            : etape === "fiche" && selection
              ? `${selection.type} · ${selection.quartier}, ${selection.ville}`
              : undefined
        }
        taille="lg"
        pied={
          etape === "fiche" ? (
            <>
              <Button variante="secondaire" onClick={fermer}>Fermer</Button>
              <Button icone={CalendarCheck} onClick={() => setEtape("demande")}>Demander une réservation</Button>
            </>
          ) : etape === "demande" ? (
            <>
              <Button variante="secondaire" icone={ArrowLeft} onClick={() => setEtape("fiche")} disabled={envoi}>
                Retour
              </Button>
              <Button type="submit" form={ID_FORMULAIRE_DEMANDE} icone={Send} chargement={envoi}>
                {envoi ? "Envoi…" : "Envoyer ma demande"}
              </Button>
            </>
          ) : (
            <Button onClick={fermer}>Fermer</Button>
          )
        }
      >
        {selection && etape === "demande" && (
          <FormulaireDemande
            appartement={selection}
            onEnvoi={setEnvoi}
            onEnvoyee={(d) => {
              setDemande(d);
              setEtape("envoyee");
            }}
          />
        )}

        {selection && etape === "envoyee" && demande && (
          <div className="py-4 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
              <CircleCheck className="size-7" aria-hidden />
            </span>
            <p className="mt-5 font-display text-2xl font-semibold">Merci, votre demande est bien enregistrée</p>
            <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-encre/70">
              Demande <span className="font-semibold text-encre">{demande.reference}</span> pour{" "}
              <span className="font-semibold text-encre">{selection.nom}</span>, du {date(demande.dateDebut)} au{" "}
              {date(demande.dateFin)}. Total estimé : {montant(demande.montantTotal)}.
            </p>
            <ul className="mx-auto mt-6 max-w-md space-y-2.5 rounded-2xl bg-sable-100 p-5 text-left text-sm text-encre/75">
              <li className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                <span>
                  Le propriétaire étudie votre demande et vous répond à{" "}
                  <b className="break-all font-semibold text-encre">{demande.email}</b>.
                </span>
              </li>
              <li className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                Si elle est acceptée, vous recevez le contrat et vos identifiants pour l&apos;espace locataire.
              </li>
              <li className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                Le paiement se fait ensuite, au plus tard le jour de l&apos;arrivée.
              </li>
            </ul>
          </div>
        )}

        {selection && etape === "fiche" && (
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <Photo src={selection.photo} alt={selection.nom} className="aspect-[4/3] w-full rounded-2xl" />
            <div>
              <div className="flex items-center justify-between">
                <BadgeStatut statut={selection.statut} />
                <p>
                  <span className="font-display text-2xl font-semibold text-brand-800">{montant(selection.tarif)}</span>{" "}
                  <span className="text-sm text-encre/50">{unite(selection.periodicite)}</span>
                </p>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-encre/75">{selection.description}</p>
              <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                <li className="rounded-xl bg-sable-100 p-2"><b className="block">{selection.surface} m²</b>surface</li>
                <li className="rounded-xl bg-sable-100 p-2"><b className="block">{selection.chambres}</b>chambre{selection.chambres > 1 ? "s" : ""}</li>
                <li className="rounded-xl bg-sable-100 p-2"><b className="block">{selection.capacite}</b>personnes</li>
              </ul>
              <p className="mt-5 text-sm font-semibold">Équipements</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {selection.equipements.map((e) => (
                  <li key={e} className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">{e}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>    </>
  );
}
