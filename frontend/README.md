# Les Résidences B&B — Frontend (Next.js)

Application de gestion de location d'appartements : page publique, espace propriétaire et espace locataire.
Next.js 16 (App Router, JavaScript) et Tailwind CSS 4.

## Démarrer

```bash
cp .env.example .env.local   # facultatif : le mode démo est actif par défaut
npm install
npm run dev                  # http://localhost:3000
```

Comptes de démonstration (mot de passe `demo1234`) :

| Rôle         | Identifiant            |
|--------------|------------------------|
| Propriétaire | `proprietaire@demo.fr` |
| Locataire    | `locataire@demo.fr`    |

En mode démo, les modifications sont enregistrées dans le navigateur (localStorage).
Le lien « Réinitialiser » du bandeau jaune remet les données d'exemple à zéro.

## Pages

| Adresse               | Contenu                                                  | Accès        |
|-----------------------|----------------------------------------------------------|--------------|
| `/`                   | Présentation, appartements, tarifs, statut               | Public       |
| `/connexion`          | Connexion, mot de passe oublié                           | Public       |
| `/admin`              | Libres, réservés, occupés, arrivées à venir, impayés     | Propriétaire |
| `/admin/appartements` | Liste, ajout, modification, archivage                    | Propriétaire |
| `/admin/calendrier`   | Disponibilités par appartement (vue planning mensuelle)  | Propriétaire |
| `/admin/reservations` | Création avec calcul du montant, confirmation, annulation, contrat | Propriétaire |
| `/admin/locataires`   | Liste, fiche (`/admin/locataires/[id]`), historique, création de l'accès | Propriétaire |
| `/admin/paiements`    | Saisie, reste dû, quittances                             | Propriétaire |
| `/admin/impayes`      | Soldes en retard, relance par e-mail                     | Propriétaire |
| `/mon-espace`         | Réservations, contrat, paiements, quittances             | Locataire    |

## Organisation du code

```
src/
├── app/                     Pages (App Router) et routes serveur
│   └── api/
│       ├── auth/*           Connexion / déconnexion / mot de passe oublié / session
│       └── laravel/[...]    Relais vers l'API Laravel (ajoute le jeton)
├── proxy.js                 Redirections selon le rôle (ancien « middleware »)
├── components/
│   ├── ui/                  Composants communs : Button, Champ, Modal, Toast, Confirmation, Tableau…
│   ├── layout/              En-tête unique, menu propriétaire, pied de page
│   ├── admin/ locataire/ public/ auth/ documents/
├── hooks/                   useDonnees (chargement/erreur), useFormulaire (validation), useSession
├── services/                index.js = point d'entrée unique ; demo.js = données d'exemple ; requete.js = client HTTP
└── lib/                     config, formats (dates, montants), calculs métier, validation
```

Les pages n'appellent que `@/services`. Pour brancher une ressource sur Laravel, il suffit de passer
`NEXT_PUBLIC_MODE_DEMO=false` : chaque fonction de `services/index.js` contient déjà l'appel à l'API correspondant.

## Authentification et sécurité

1. Le formulaire envoie l'identifiant à `POST /api/auth/connexion` (route Next.js).
2. Cette route appelle `POST {API_URL}/connexion` et attend `{ jeton, utilisateur: { id, nom, role, locataireId? } }`.
3. Le jeton Sanctum est placé dans un cookie **httpOnly** (`domora_jeton`), que le JavaScript de la page ne peut pas lire.
4. Les appels du navigateur passent par `/api/laravel/*`, qui ajoute `Authorization: Bearer <jeton>`.
5. `proxy.js` redirige selon le rôle. **C'est seulement un confort d'interface** : Laravel doit revérifier le rôle à chaque requête.

Next.js ne se connecte jamais à MySQL.

## Contrat attendu de l'API Laravel

Les réponses JSON utilisent les noms de champs en camelCase de `src/lib/donnees-exemple.js`
(Laravel peut les produire avec des API Resources). Les erreurs de validation suivent le format standard de Laravel
`422 { message, errors: { champ: ["message"] } }` : elles s'affichent automatiquement sous les bons champs.

Routes utilisées : `appartements`, `admin/tableau-de-bord`, `admin/appartements` (+ `/{id}/archiver`, `/{id}/restaurer`),
`admin/locataires` (+ `/{id}/acces`), `admin/reservations` (+ `/{id}/confirmer`, `/{id}/annuler`),
`admin/paiements`, `admin/impayes`, `mon-espace/reservations`, `mon-espace/quittances`,
`connexion`, `deconnexion`, `mot-de-passe-oublie`, `demandes-reservation`.

### Demande de réservation publique (`POST demandes-reservation`, sans connexion)

Envoyée par un visiteur depuis la fiche d'un logement sur l'accueil. Corps :
`{ appartementId, dateDebut, dateFin, nombreVoyageurs, prenom, nom, email, telephone, message? }`.
Réponse : `{ reference, montantTotal }`.

Laravel doit :
- limiter le débit (`throttle`) et valider dates (arrivée ≥ aujourd'hui, départ > arrivée), capacité et chevauchements ;
- en cas de chevauchement, répondre 422 sur `dateDebut` **sans** dévoiler la réservation existante ;
- créer le locataire si l'e-mail est inconnu (sans lui donner d'accès), puis une réservation `en_attente` avec `origine: "site"` ;
- prévenir le propriétaire et envoyer un accusé de réception au demandeur.

La liste publique `GET appartements` renvoie aussi `caution` et `periodesIndisponibles: [{ debut, fin }]`
(dates seulement, aucune information sur les locataires).

## Règles de gestion déjà appliquées côté interface (Laravel reste la référence)

- Montant = nuits × tarif (tarif à la nuit) ou mois entamés × tarif (tarif au mois), plus la caution.
- Refus des réservations qui se chevauchent sur un même appartement.
- Paiement limité au reste dû ; un solde est « impayé » quand l'échéance (date d'arrivée) est passée.
- Pas d'archivage d'un appartement qui a une réservation en cours ou à venir.
- Confirmation demandée avant chaque annulation ou archivage.

## Note

En production (`npm run build && npm start`), les cookies sont marqués `Secure` : utilisez HTTPS
(ou `localhost`). Avec `npm run dev`, cela fonctionne aussi sur un domaine local en HTTP.
