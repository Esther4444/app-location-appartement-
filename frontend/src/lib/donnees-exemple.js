// Données d'exemple utilisées tant que l'API Laravel n'est pas prête.
// Les dates sont calculées à partir d'aujourd'hui pour que la démo reste vivante.
import { ajouterJours, aujourdhui, calculerMontant } from "./calculs";

const photo = (fichier) => `/images/appartements/${fichier}`;

export const UTILISATEURS_DEMO = [
  {
    id: 1,
    identifiant: "proprietaire@demo.fr",
    motDePasse: "demo1234",
    nom: "Hélène Durand",
    role: "proprietaire",
  },
  {
    id: 2,
    identifiant: "locataire@demo.fr",
    motDePasse: "demo1234",
    nom: "Karim Benali",
    role: "locataire",
    locataireId: 1,
  },
];

const APPARTEMENTS = [
  {
    id: 1,
    reference: "APT-001",
    nom: "Le Belvédère",
    type: "T3",
    adresse: "Quartier Louis",
    quartier: "Louis",
    ville: "Libreville",
    chambres: 2,
    surface: 75,
    capacite: 4,
    tarif: 50000,
    periodicite: "nuit",
    caution: 100000,
    description:
      "T3 élégant avec moulures et lustre en cristal : salon avec deux canapés, coin repas pour six et cuisine séparée. Deux chambres doubles.",
    equipements: ["Wi-Fi", "Climatisation", "Smart TV", "Cuisine équipée", "Lave-linge"],
    photo: photo("belvedere.jpg"),
    archive: false,
  },
  {
    id: 2,
    reference: "APT-002",
    nom: "Résidence Les Platanes",
    type: "T3",
    adresse: "Batterie IV",
    quartier: "Batterie IV",
    ville: "Libreville",
    chambres: 2,
    surface: 95,
    capacite: 4,
    tarif: 50000,
    periodicite: "nuit",
    caution: 100000,
    description:
      "Grand appartement idéal pour les séjours longs : vaste séjour ouvert, salle à manger, véranda vitrée et cuisine indépendante.",
    equipements: ["Wi-Fi", "Ventilateur de plafond", "Véranda", "Lave-vaisselle", "Parking"],
    photo: photo("platanes.jpg"),
    archive: false,
  },
  {
    id: 3,
    reference: "APT-003",
    nom: "Le Panorama",
    type: "T3",
    adresse: "Boulevard du Bord de mer",
    quartier: "Bord de mer",
    ville: "Libreville",
    chambres: 2,
    surface: 90,
    capacite: 5,
    tarif: 50000,
    periodicite: "nuit",
    caution: 100000,
    description:
      "Séjour très lumineux ouvert sur un grand balcon avec vue sur la mer. Table pour six, coin salon avec télévision.",
    equipements: ["Wi-Fi", "Climatisation", "Balcon", "Vue mer", "Ascenseur"],
    photo: photo("panorama.jpg"),
    archive: false,
  },
];

const LOCATAIRES = [
  ["Karim", "Benali", "locataire@demo.fr", "077 12 34 56", "Ingénieur", true],
  ["Sophie", "Lemaire", "sophie.lemaire@exemple.fr", "066 98 76 54", "Consultante", true],
  ["Thomas", "Nguyen", "thomas.nguyen@exemple.fr", "074 45 12 89", "Médecin interne", false],
  ["Amina", "Diallo", "amina.diallo@exemple.fr", "077 33 21 47", "Chercheuse", true],
  ["Lucas", "Moreau", "lucas.moreau@exemple.fr", "066 77 88 99", "Étudiant", false],
  ["Julie", "Fontaine", "julie.fontaine@exemple.fr", "074 61 52 43", "Architecte", false],
];

export function creerDonneesExemple() {
  const j = aujourdhui();
  const d = (n) => ajouterJours(j, n);

  const locataires = LOCATAIRES.map(([prenom, nom, email, telephone, profession, acces], i) => ({
    id: i + 1,
    prenom,
    nom,
    email,
    telephone,
    profession,
    pieceIdentite: `CNI ${String(420000 + i * 7919).padStart(8, "0")}`,
    adresse: ["Akanda, Libreville", "Glass, Libreville", "Nzeng-Ayong, Libreville"][i % 3],
    notes: "",
    creeLe: d(-120 + i * 9),
    acces: acces ? { actif: true, identifiant: email, creeLe: d(-60 + i) } : null,
  }));

  // [appartementId, locataireId, debut, fin, statut, decalageEcheance]
  const brut = [
    [1, 1, -6, 5, "confirmee"], // occupé, partiellement payé
    [2, 4, -40, 50, "confirmee"], // séjour long en cours, impayé
    [1, 2, 7, 12, "confirmee"], // arrivée à venir, soldée
    [1, 3, 14, 20, "en_attente"], // en attente de confirmation
    [3, 5, -25, -18, "terminee"],
    [3, 2, -45, -35, "terminee"],
    [2, 6, -100, -40, "terminee"],
    [1, 6, 22, 25, "confirmee"],
    [3, 5, -15, -10, "annulee"],
    [1, 1, -60, -53, "terminee"],
  ];

  const reservations = brut.map(([appartementId, locataireId, debut, fin, statut], i) => {
    const appartement = APPARTEMENTS.find((a) => a.id === appartementId);
    const calcul = calculerMontant(appartement, d(debut), d(fin));
    return {
      id: i + 1,
      reference: `RES-2026-${String(i + 1).padStart(3, "0")}`,
      appartementId,
      locataireId,
      dateDebut: d(debut),
      dateFin: d(fin),
      nombreVoyageurs: Math.min(appartement.capacite, 2),
      statut,
      montantLoyer: calcul.loyer,
      caution: calcul.caution,
      montantTotal: calcul.total,
      dateEcheance: d(debut),
      creeLe: d(debut - 20),
      motifAnnulation: statut === "annulee" ? "Changement de dates du locataire" : "",
      contrat:
        statut === "en_attente" || statut === "annulee"
          ? null
          : { numero: `CTR-2026-${String(i + 1).padStart(3, "0")}`, genereLe: d(debut - 15) },
      notes: "",
    };
  });

  const total = (id) => reservations.find((r) => r.id === id).montantTotal;

  // [reservationId, montant, jour, mode]
  const brutPaiements = [
    [1, 300000, -10, "virement"],
    [2, 1500000, -40, "virement"],
    [3, total(3), -2, "carte"],
    [5, total(5), -26, "carte"],
    [6, total(6), -31, "especes"],
    [7, total(7), -101, "virement"],
    [10, total(10), -61, "cheque"],
  ];

  const paiements = brutPaiements.map(([reservationId, montantPaye, jour, mode], i) => ({
    id: i + 1,
    reference: `PAY-2026-${String(i + 1).padStart(3, "0")}`,
    reservationId,
    montant: montantPaye,
    date: d(jour),
    mode,
    referenceTransaction: mode === "virement" ? `VIR${84213 + i * 17}` : "",
    quittance: { numero: `QUI-2026-${String(i + 1).padStart(3, "0")}` },
  }));

  return {
    version: 3,
    appartements: structuredClone(APPARTEMENTS),
    locataires,
    reservations,
    paiements,
  };
}
