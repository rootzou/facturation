# Modules Generaux

Dashboard, Agenda, Authentification, Abonnements et Parametres entreprise.

---

## 1. Tableau de bord (`/`)

### Description

Vue d'ensemble de l'activite de l'entreprise avec KPIs et graphiques.

### Statistiques affichees

| KPI            | Source                | Module requis |
| -------------- | --------------------- | ------------- |
| Clients        | `clients` table       | `crm`         |
| Factures       | `invoices` table      | `invoices`    |
| Employes       | `employees` table     | `hr`          |
| Revenus        | `invoices` (somme)    | -             |

### Composants

- **Cartes KPI** : 4 cartes avec icones colorees (filtrees par module actif)
- **Graphique revenus** : BarChart Recharts sur 6 mois
- **Factures recentes** : Liste des 5 dernieres factures avec lien direct
- **Alertes** : Notification des factures en attente de paiement
- **Badge abonnement** : Affiche le plan actif + statut

### API

| Endpoint       | Methode | Description              |
| -------------- | ------- | ------------------------ |
| `/api/dashboard` | GET   | Toutes les statistiques  |

---

## 2. Agenda (`/agenda`)

### Description

Gestion des rendez-vous et evenements avec interface type Google Calendar.

### Types d'elements

| Type          | Description           | Couleur   |
| ------------- | --------------------- | --------- |
| `appointment` | Rendez-vous           | Bleu ciel |
| `event`       | Evenement             | Indigo    |

### Statuts

| Statut      | Label    |
| ----------- | -------- |
| `scheduled` | Planifie |
| `done`      | Termine  |
| `canceled`  | Annule   |

### Champs d'un element

| Champ               | Type         | Description                     |
| ------------------- | ------------ | ------------------------------- |
| `title`             | VARCHAR(200) | Titre (requis)                  |
| `description`       | TEXT          | Description detaillee           |
| `type`              | ENUM         | `appointment` ou `event`        |
| `start_at`          | DATETIME     | Date/heure de debut (requis)    |
| `end_at`            | DATETIME     | Date/heure de fin               |
| `location`          | VARCHAR(200) | Lieu                            |
| `all_day`           | TINYINT(1)   | Toute la journee                |
| `reminder_minutes`  | INT          | Rappel en minutes (defaut 15)   |
| `status`            | ENUM         | Statut de l'element             |
| `client_id`         | INT          | FK vers `clients` (optionnel)   |
| `assigned_to`       | INT          | FK vers `employees` (optionnel) |

### Affichage

- **Sidebar gauche** : Mini-calendrier du mois + filtres avances
- **Zone principale** : Elements groupes par jour avec en-tete date
- **Chaque element** : Titre, badges type/statut, horaire, lieu, description
- **Filtres** : Recherche, type, statut, plage de dates

### Filtres avances

- Recherche textuelle (titre, description, lieu)
- Filtre par type (Rendez-vous / Evenement)
- Filtre par statut (Planifie / Termine / Annule)
- Filtre par plage de dates (debut / fin)
- Pagination (10 / 20 / 50 par page)

### Validation

- Titre et date de debut obligatoires
- La date de debut ne peut pas etre dans le passe (pour les creations)
- La date de fin doit etre posterieure a la date de debut

### API

| Endpoint                      | Methode | Description             |
| ----------------------------- | ------- | ----------------------- |
| `/api/agenda`                 | GET     | Liste avec filtres      |
| `/api/agenda/create`          | POST    | Creer                   |
| `/api/agenda/:id`             | GET     | Detail                  |
| `/api/agenda/:id/edit`        | POST    | Modifier                |
| `/api/agenda/:id/delete`      | DELETE  | Supprimer               |

---

## 3. Authentification (`/login`, `/register`)

### Description

Systeme d'authentification JWT avec gestion des sessions.

### Fonctionnalites

- **Connexion** : Email + mot de passe → token JWT
- **Inscription** : Creation de compte + entreprise
- **JWT** : Token stocke dans localStorage, expire apres 24h
- **Auto-refresh** : Interceptor Axios gere les erreurs 401
- **Multi-tenant** : Isolation des donnees par `company_id`

### Routes API

| Endpoint                   | Methode | Description          |
| -------------------------- | ------- | -------------------- |
| `/api/auth/login`          | POST    | Connexion            |
| `/api/auth/register`       | POST    | Inscription          |
| `/api/auth/me`             | GET     | Profil utilisateur   |

### Contexte React (`AuthContext`)

| Propriete     | Description                           |
| ------------- | ------------------------------------- |
| `user`        | Utilisateur connecte                  |
| `company`     | Entreprise de l'utilisateur           |
| `subscription`| Abonnement actif                      |
| `hasModule()` | Verifie l'acces a un module           |
| `loading`     | Etat de chargement initial            |
| `loadUser()`  | Recharge les donnees utilisateur      |

---

## 4. Abonnements (`/plans`)

### Plans disponibles

| Plan       | Prix/mois | Prix/an  | Max users | Max clients | Max employes | Modules            |
| ---------- | --------- | -------- | --------- | ----------- | ------------ | ------------------ |
| Gratuit    | 0 TND     | 0 TND    | 1         | 10          | 0            | invoices, agenda   |
| Starter    | 49 TND    | 499 TND  | 3         | 50          | 10           | invoices, crm      |
| Pro        | 99 TND    | 999 TND  | 10        | 200         | 50           | invoices, crm, hr  |
| Enterprise | 199 TND   | 1999 TND | 999       | 9999        | 999          | invoices, crm, hr  |

### Modules controlles

| Code       | Description          |
| ---------- | -------------------- |
| `invoices` | Facturation          |
| `crm`      | CRM                  |
| `hr`       | Ressources humaines  |

### Gestion

- Changement de plan via `PUT /api/companies/change_plan/:id`
- Rechargement automatique du contexte utilisateur apres changement
- Le plan actif est mis en evidence avec un anneau colore

### API

| Endpoint                           | Methode | Description           |
| ---------------------------------- | ------- | --------------------- |
| `/api/plans`                       | GET     | Liste des plans       |
| `/api/companies/change_plan/:id`   | PUT     | Changer de plan       |

---

## 5. Parametres entreprise (`/settings`)

### Champs configurables

| Champ       | Description                    |
| ----------- | ------------------------------ |
| `name`      | Nom de l'entreprise            |
| `email`     | Email de contact               |
| `phone`     | Telephone                      |
| `address`   | Adresse postale                |
| `tax_id`    | Matricule fiscal               |
| `currency`  | Devise (TND, EUR, USD)         |
| `timezone`  | Fuseau horaire                 |

### API

| Endpoint                       | Methode | Description         |
| ------------------------------ | ------- | ------------------- |
| `/api/companies/:id`           | GET     | Recuperer les donnees|
| `/api/companies/:id/edit`      | POST    | Modifier            |

---

## Fichiers lies

| Fichier                                 | Role                        |
| --------------------------------------- | --------------------------- |
| `src/pages/dashboard/Dashboard.jsx`     | Tableau de bord             |
| `src/pages/agenda/AgendaPage.jsx`       | Agenda                      |
| `src/pages/auth/Login.jsx`              | Connexion                   |
| `src/pages/auth/Register.jsx`           | Inscription                 |
| `src/pages/plans/PlansPage.jsx`         | Abonnements                 |
| `src/pages/companies/CompanySettings.jsx`| Parametres entreprise      |
| `src/context/AuthContext.jsx`           | Contexte auth global        |
| `src/components/layout/Sidebar.jsx`     | Navigation laterale         |
| `src/components/layout/Header.jsx`      | En-tete                     |
| `src/components/layout/Layout.jsx`      | Mise en page globale        |
| `application/controllers/api/Dashboard.php`  | API dashboard         |
| `application/controllers/api/Agenda.php`     | API agenda             |
| `application/controllers/api/Auth.php`       | API authentification   |
| `application/controllers/api/Plans.php`      | API plans              |
| `application/controllers/api/Companies.php`  | API entreprises        |
| `application/libraries/Auth_lib.php`         | Bibliotheque JWT       |
