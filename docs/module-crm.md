# Module CRM

Gestion de la relation client et du pipeline des opportunites commerciales.

**Droit requis** : `crm`

## Pages

- `/clients` — Liste des clients
- `/clients/new` — Creer un client
- `/clients/:id/edit` — Modifier un client
- `/deals` — Pipeline des opportunites

---

## 1. Clients (`/clients`)

### Types de clients

| Type        | Description                 |
| ----------- | --------------------------- |
| `individual`| Personne physique           |
| `company`   | Societe / personne morale   |

### Champs d'un client

| Champ          | Type         | Description                    |
| -------------- | ------------ | ------------------------------ |
| `uuid`         | CHAR(36)     | Identifiant unique public      |
| `type`         | ENUM         | `individual` ou `company`      |
| `firstname`    | VARCHAR(100) | Prenom (individu)              |
| `lastname`     | VARCHAR(100) | Nom (individu)                 |
| `company_name` | VARCHAR(200)| Raison sociale (societe)      |
| `email`        | VARCHAR(100) | Email de contact               |
| `phone`        | VARCHAR(50)  | Telephone fixe                 |
| `mobile`       | VARCHAR(50)  | Telephone portable             |
| `address`      | TEXT          | Adresse postale                |
| `city`         | VARCHAR(100) | Ville                          |
| `postal_code`  | VARCHAR(10)  | Code postal                    |
| `country`      | VARCHAR(100) | Pays                           |
| `tax_id`       | VARCHAR(100) | Matricule fiscal               |
| `notes`        | TEXT          | Notes internes                 |

### Affichage (vue en cartes)

Les clients sont affiches en grille de cartes (3 colonnes) avec :
- **En-tete** : Nom + badge type (Societe / Individu)
- **Contact** : Email, Telephone
- **Actions** : Modifier, Supprimer

### API

| Endpoint                     | Methode | Description         |
| ---------------------------- | ------- | ------------------- |
| `/api/clients`               | GET     | Liste avec filtres  |
| `/api/clients/create`        | POST    | Creer               |
| `/api/clients/:id`           | GET     | Detail              |
| `/api/clients/:id/edit`      | POST    | Modifier            |
| `/api/clients/:id`           | DELETE  | Supprimer           |

### Parametres de query

`search`, `type`, `limit`, `offset`

---

## 2. Opportunites / Deals (`/deals`)

### Pipeline Kanban

Les opportunites sont organisees en colonnes (pipeline) representant les etapes de vente :

| Etape       | Description                          |
| ----------- | ------------------------------------ |
| `lead`      | Prospect identifie                   |
| `qualified` | Prospect qualifie                    |
| `proposal`  | Proposition envoyee                  |
| `negotiation`| En cours de negociation             |
| `won`       | Affaire gagnee                       |
| `lost`      | Affaire perdue                       |

### Champs d'une opportunite

| Champ                  | Type         | Description                     |
| ---------------------- | ------------ | ------------------------------- |
| `title`                | VARCHAR(200) | Titre de l'opportunite (requis) |
| `client_id`            | INT          | FK vers `clients` (optionnel)   |
| `value`                | DECIMAL(12,2)| Montant estime en TND           |
| `stage`                | ENUM         | Etape actuelle du pipeline      |
| `probability`          | INT          | Probabilite de closing (0-100%) |
| `expected_close_date`  | DATE         | Date prevue de closing          |
| `notes`                | TEXT          | Notes et commentaires           |

### Affichage

- **Vue pipeline** : Colonnes Kanban avec cartes par stage
- **Chaque carte** : Titre, nom du client, montant, probabilite
- **Actions rapides** : Changer d'etape via select, Modifier, Supprimer
- **Stats par stage** : Nombre d'opportunites + total montant

### API

| Endpoint                     | Methode | Description             |
| ---------------------------- | ------- | ----------------------- |
| `/api/deals`                 | GET     | Pipeline complet        |
| `/api/deals/create`          | POST    | Creer                   |
| `/api/deals/:id`             | GET     | Detail                  |
| `/api/deals/:id/edit`        | POST    | Modifier (y compris etape)|
| `/api/deals/:id/delete`      | DELETE  | Supprimer               |

---

## 3. Activites

Les activites sont liees aux deals et incluent :
- Appels
- Emails
- Reunions
- Notes
- Taches

Modele : `Activity_model.php`

---

## Fichiers lies

| Fichier                               | Role                         |
| ------------------------------------- | ---------------------------- |
| `src/pages/crm/ClientsList.jsx`       | Liste clients (cartes)       |
| `src/pages/crm/ClientForm.jsx`        | Formulaire client            |
| `src/pages/crm/DealsList.jsx`         | Pipeline opportunites        |
| `application/controllers/api/Clients.php` | API clients              |
| `application/controllers/api/Deals.php`   | API deals                |
| `application/models/Client_model.php`  | Model client                 |
| `application/models/Deal_model.php`    | Model deal                   |
| `application/models/Activity_model.php`| Model activite               |
| `database/schema.sql`                 | Schema tables (lines 127-200)|
