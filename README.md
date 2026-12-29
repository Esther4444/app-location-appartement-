<div align="center">

<img src="frontend/public/images/logo/pastille.png" alt="Logo Les Résidences B&B" width="96" />

# Les Résidences B&B

**Application web de location d'appartements meublés à Libreville (Gabon)**

Site public de réservation · Espace propriétaire · Espace locataire

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![Laravel](https://img.shields.io/badge/API_Laravel-à_venir-FF2D20?logo=laravel&logoColor=white)

</div>

![Page d'accueil](docs/captures/accueil.png)

## Présentation

Les Résidences B&B permet de louer des appartements meublés à la nuit et de gérer toute l'activité depuis un seul outil :

- **Pour les visiteurs** : consulter les appartements, leurs photos, leurs disponibilités et leur tarif (**50 000 FCFA la nuit**), puis envoyer une demande de réservation **sans créer de compte**.
- **Pour le propriétaire** : suivre l'occupation, confirmer les réservations, générer les contrats, enregistrer les paiements, éditer les quittances et relancer les impayés.
- **Pour les locataires** : retrouver leur séjour, leur contrat, leurs paiements et leurs quittances dans un espace personnel.

Le site est **responsive** : il s'adapte au téléphone, à la tablette et à l'ordinateur.

## Fonctionnalités

| Espace | Fonctionnalités |
|---|---|
| **Site public** | Présentation, catalogue des appartements avec statut en temps réel (libre / réservé / occupé), fiche détaillée, tarifs et conditions, formulaire de demande de réservation avec estimation du montant |
| **Propriétaire** | Tableau de bord, gestion des appartements, calendrier mensuel des disponibilités, réservations (création, confirmation, annulation), fiches locataires, paiements, contrats et quittances imprimables en PDF, liste des impayés avec relance par e-mail |
| **Locataire** | Séjour en cours, historique des réservations, contrat, paiements et quittances |

## Captures d'écran

| Tableau de bord du propriétaire | Version mobile |
|---|---|
| ![Tableau de bord](docs/captures/tableau-de-bord.png) | <img src="docs/captures/accueil-mobile.png" alt="Accueil sur mobile" width="260" /> |

**Calendrier des disponibilités**

![Calendrier](docs/captures/calendrier.png)

**Espace locataire**

![Espace locataire](docs/captures/espace-locataire.png)

## Technologies

- **Frontend** : [Next.js 16](https://nextjs.org) (App Router), React 19, Tailwind CSS 4, icônes [Lucide](https://lucide.dev)
- **Backend** : API [Laravel](https://laravel.com) avec Sanctum (en cours de développement)

## Installation

**Prérequis** : [Node.js](https://nodejs.org) 20 ou plus récent.

```bash
git clone https://github.com/Esther4444/app-location-appartement-.git
cd app-location-appartement-/frontend
npm install
npm run dev
```

Ouvrez ensuite <http://localhost:3000>.

L'application fonctionne d'emblée en **mode démonstration** : elle utilise des données d'exemple enregistrées dans le navigateur, sans API ni base de données. Le lien « Réinitialiser » du bandeau jaune remet ces données à zéro.

### Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Propriétaire | `proprietaire@demo.fr` | `demo1234` |
| Locataire | `locataire@demo.fr` | `demo1234` |

### Configuration (facultatif)

Copiez `frontend/.env.example` en `frontend/.env.local` pour modifier les réglages :

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `NEXT_PUBLIC_MODE_DEMO` | `true` : données d'exemple · `false` : connexion à l'API Laravel | `true` |
| `API_URL` | Adresse de l'API Laravel | `http://localhost:8000/api` |
| `NEXT_PUBLIC_DEVISE` | Devise affichée (`XAF` = francs CFA) | `XAF` |

### Commandes utiles

| Commande | Action |
|---|---|
| `npm run dev` | Lance le site en développement |
| `npm run build` | Prépare la version de production |
| `npm run start` | Lance la version de production |
| `npm run lint` | Vérifie la qualité du code |

## Structure du projet

```
app-location-appartement/
├── frontend/      Application Next.js (site public, espace propriétaire, espace locataire)
├── backend/       API Laravel (à venir)
└── docs/          Captures d'écran
```

La documentation technique du frontend (pages, organisation du code, authentification, contrat d'API attendu côté Laravel) se trouve dans [frontend/README.md](frontend/README.md).

## Avancement

- [x] Site public et demande de réservation en ligne
- [x] Espace propriétaire complet
- [x] Espace locataire
- [x] Affichage adapté au mobile, à la tablette et à l'ordinateur
- [ ] API Laravel et base de données
- [ ] Mise en ligne

---

<div align="center">
<sub>© Les Résidences B&B — Libreville, Gabon</sub>
</div>
